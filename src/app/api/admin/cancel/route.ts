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

    if (!bookingId) {
      return NextResponse.json({ error: "bookingId required" }, { status: 400 });
    }

    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: "CANCELLED",
        payment: {
          update: {
            paid: false,
          },
        },
      },
      include: { payment: true, user: true, service: true },
    });

    if (booking.user?.email) {
      const { sendBookingStatusEmail } = await import('@/lib/mailer');
      await sendBookingStatusEmail(booking.user.email, 'cancelled', {
        id: booking.id,
        scheduledAt: booking.scheduledAt,
        serviceName: booking.service?.name,
        amountCents: booking.payment?.amountCents,
      });
    }

    return NextResponse.json({ booking });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Could not cancel booking" }, { status: 500 });
  }
}
