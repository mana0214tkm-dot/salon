import { NextResponse } from "next/server";
import { BookingStatus, type Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SERVICES } from "@/data/services";
import { isDateBookable } from "@/lib/schedule";
import { readSchedule } from "@/lib/schedule-storage";
import { isRequestAuthorized } from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userEmail, userName, serviceId, scheduledAt, note } = body;

    if (!serviceId || !scheduledAt || !userEmail || !userName?.trim()) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const service = SERVICES.find((item) => item.id === serviceId);
    const scheduledDate = new Date(scheduledAt);
    if (!service || Number.isNaN(scheduledDate.getTime())) {
      return NextResponse.json({ error: "Invalid service or scheduled time" }, { status: 400 });
    }

    const schedule = await readSchedule();
    if (!isDateBookable(scheduledDate, schedule)) {
      return NextResponse.json({ error: "営業日ではないか、予約可能時間外です。別の日時をお選びください。" }, { status: 400 });
    }

    // The menu is maintained in code, so ensure its matching DB record exists before booking.
    await prisma.service.upsert({
      where: { id: service.id },
      create: { id: service.id, name: service.name, description: service.description, durationMin: service.durationMin, priceCents: service.priceCents },
      update: { name: service.name, description: service.description, durationMin: service.durationMin, priceCents: service.priceCents },
    });

    const bookingStart = scheduledDate;
    const bookingEnd = new Date(bookingStart.getTime() + service.durationMin * 60 * 1000);
    const dayStart = new Date(bookingStart);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(bookingStart);
    dayEnd.setHours(23, 59, 59, 999);

    const conflicting = await prisma.booking.findMany({
      where: {
        status: { not: "CANCELLED" },
        scheduledAt: {
          gte: dayStart,
          lte: dayEnd,
        },
      },
      include: { service: true },
    });

    const hasConflict = conflicting.some((existing) => {
      const existingStart = new Date(existing.scheduledAt);
      const existingEnd = new Date(existingStart.getTime() + (existing.service.durationMin || service.durationMin) * 60 * 1000);
      return existingStart < bookingEnd && existingEnd > bookingStart;
    });

    if (hasConflict) {
      return NextResponse.json({ error: "この時間帯はすでに予約が入っているため選択できません。別の時間をお選びください。" }, { status: 409 });
    }

    // upsert user
    const user = await prisma.user.upsert({
      where: { email: userEmail },
      create: { email: userEmail, name: userName || null },
      update: { name: userName || undefined },
    });

    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        serviceId,
        scheduledAt: scheduledDate,
        note: note || null,
        status: "PENDING",
        payment: {
          create: {
            method: "BANK_TRANSFER",
            paid: false,
            amountCents: service.priceCents,
          },
        },
      },
      include: { payment: true, user: true },
    });

    // return bank transfer instructions in response so frontend can show them
    const bankInfo = {
      accountName: process.env.BANK_ACCOUNT_NAME || "Salon Sample",
      accountNumber: process.env.BANK_ACCOUNT_NUMBER || "000-0000-000",
      bankName: process.env.BANK_NAME || "Sample Bank",
      note: `予約ID: ${booking.id}`,
    };

    // send confirmation email (best-effort)
    try {
      const emailHtml = `
        <p>ご予約ありがとうございます。以下の内容で予約を受け付けました。</p>
        <ul>
          <li>予約ID: ${booking.id}</li>
          <li>サービス: ${booking.serviceId}</li>
          <li>日時: ${booking.scheduledAt.toISOString()}</li>
        </ul>
        <p>振込先:</p>
        <ul>
          <li>銀行名: ${bankInfo.bankName}</li>
          <li>口座名義: ${bankInfo.accountName}</li>
          <li>口座番号: ${bankInfo.accountNumber}</li>
          <li>振込人名に予約IDを入れてください: ${booking.id}</li>
        </ul>
      `;

      // dynamic import to avoid requiring nodemailer in environments without SMTP
      const { sendBookingEmail } = await import('@/lib/mailer');
      if (booking.user?.email) {
        await sendBookingEmail(booking.user.email, 'ご予約確認', emailHtml);
      }
    } catch (emailErr) {
      console.error('Email send failed', emailErr);
    }

    return NextResponse.json({ booking, bankInfo }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  if (!isRequestAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const status = url.searchParams.get("status");
  const email = url.searchParams.get("email");

  const where: Prisma.BookingWhereInput = {};

  if (status) {
    if (!Object.values(BookingStatus).includes(status as BookingStatus)) {
      return NextResponse.json({ error: "Invalid booking status" }, { status: 400 });
    }
    where.status = status as BookingStatus;
  }

  if (email) {
    where.user = { email: email.trim() };
  }

  const list = await prisma.booking.findMany({
    where,
    include: { user: true, service: true, payment: true },
    orderBy: { scheduledAt: "asc" },
  });

  return NextResponse.json({ list });
}
