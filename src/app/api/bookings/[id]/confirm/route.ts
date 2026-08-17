import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isRequestAuthorized } from "@/lib/admin-auth";

type RouteContext = { params: Promise<{ id: string }> | { id: string } };

export async function POST(_request: Request, context: RouteContext) {
  if (!isRequestAuthorized(_request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const p = await context.params;
    const id = p?.id;

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    // mark payment as paid and booking confirmed
    const booking = await prisma.booking.update({
      where: { id },
      data: {
        status: "CONFIRMED",
        payment: {
          update: {
            paid: true,
          },
        },
      },
      include: { payment: true, user: true, service: true },
    });

    if (booking.user?.email) {
      const { sendBookingStatusEmail } = await import('@/lib/mailer');
      await sendBookingStatusEmail(booking.user.email, 'confirmed', {
        id: booking.id,
        scheduledAt: booking.scheduledAt,
        serviceName: booking.service?.name,
        amountCents: booking.payment?.amountCents,
      });
    }

    return NextResponse.json({ booking });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Could not confirm booking" }, { status: 500 });
  }
}
