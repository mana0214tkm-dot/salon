import { NextResponse } from "next/server";
import { isRequestAuthorized } from "@/lib/admin-auth";
import { DEFAULT_SCHEDULE } from "@/lib/schedule";
import { readSchedule, writeSchedule } from "@/lib/schedule-storage";

export async function GET() {
  const schedule = await readSchedule();
  return NextResponse.json({ schedule });
}

export async function POST(request: Request) {
  if (!isRequestAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const openingHours = Array.isArray(body?.openingHours) ? body.openingHours : DEFAULT_SCHEDULE.openingHours;
    const closedWeekdays = Array.isArray(body?.closedWeekdays) ? body.closedWeekdays : DEFAULT_SCHEDULE.closedWeekdays;
    const holidays = Array.isArray(body?.holidays) ? body.holidays : DEFAULT_SCHEDULE.holidays;

    const schedule = await writeSchedule({
      openingHours,
      closedWeekdays,
      holidays,
    });

    return NextResponse.json({ schedule });
  } catch {
    return NextResponse.json({ error: "Invalid schedule payload" }, { status: 400 });
  }
}
