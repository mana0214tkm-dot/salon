import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isRequestAuthorized } from "@/lib/admin-auth";

export async function POST(request: Request) {
  if (!isRequestAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const bookingId = typeof body?.bookingId === "string" ? body.bookingId : "";
    const scheduledAt = typeof body?.scheduledAt === "string" ? body.scheduledAt : "";

    if (!bookingId || !scheduledAt) {
      return NextResponse.json({ error: "bookingId and scheduledAt are required" }, { status: 400 });
    }

    const nextDate = new Date(scheduledAt);
    if (Number.isNaN(nextDate.getTime())) {
      return NextResponse.json({ error: "Invalid scheduledAt" }, { status: 400 });
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { service: true },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const start = nextDate;
    const end = new Date(start.getTime() + booking.service.durationMin * 60 * 1000);
    const dayStart = new Date(start);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(start);
    dayEnd.setHours(23, 59, 59, 999);

    const conflicting = await prisma.booking.findMany({
      where: {
        status: { not: "CANCELLED" },
        scheduledAt: { gte: dayStart, lte: dayEnd },
      },
      include: { service: true },
    });

    const hasConflict = conflicting.some((existing) => {
      if (existing.id === bookingId) return false;
      const existingStart = new Date(existing.scheduledAt);
      const existingEnd = new Date(existingStart.getTime() + existing.service.durationMin * 60 * 1000);
      return existingStart < end && existingEnd > start;
    });

    if (hasConflict) {
      return NextResponse.json({ error: "この時間帯は確定できません。別の時間を選んでください。" }, { status: 409 });
    }

    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        scheduledAt: nextDate,
      },
      include: { payment: true, user: true, service: true },
    });

    return NextResponse.json({ booking: updated });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Could not update booking" }, { status: 500 });
  }
}
