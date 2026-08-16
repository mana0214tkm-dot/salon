import { promises as fs } from "node:fs";
import path from "node:path";
import { DEFAULT_SCHEDULE, normalizeSchedule, type BookingSchedule } from "@/lib/schedule";

const schedulePath = path.join(process.cwd(), "data", "booking-schedule.json");

export async function readSchedule(): Promise<BookingSchedule> {
  try {
    const raw = await fs.readFile(schedulePath, "utf8");
    const parsed = JSON.parse(raw) as Partial<BookingSchedule>;
    return normalizeSchedule(parsed);
  } catch {
    await fs.mkdir(path.dirname(schedulePath), { recursive: true });
    await fs.writeFile(schedulePath, JSON.stringify(DEFAULT_SCHEDULE, null, 2), "utf8");
    return DEFAULT_SCHEDULE;
  }
}

export async function writeSchedule(next: BookingSchedule) {
  const normalized = normalizeSchedule(next);
  await fs.mkdir(path.dirname(schedulePath), { recursive: true });
  await fs.writeFile(schedulePath, JSON.stringify(normalized, null, 2), "utf8");
  return normalized;
}
