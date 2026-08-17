import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isRequestAuthorized } from "@/lib/admin-auth";

type RouteContext = { params: Promise<{ id: string }> | { id: string } };

export async function POST(request: Request, context: RouteContext) {
  if (!isRequestAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const p = await context.params;
    const id = p?.id;

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    const booking = await prisma.booking.update({
      where: { id },
      data: { status: "CANCELLED" },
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
