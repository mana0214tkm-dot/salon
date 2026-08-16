export type BookingSchedule = {
  openingHours: string[];
  closedWeekdays: number[];
  holidays: string[];
};

export const DEFAULT_SCHEDULE: BookingSchedule = {
  openingHours: ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"],
  closedWeekdays: [1],
  holidays: [],
};

function isValidHour(value: string) {
  return /^\d{2}:\d{2}$/.test(value);
}

export function normalizeSchedule(value: Partial<BookingSchedule> | null | undefined): BookingSchedule {
  const candidate = value ?? {};
  return {
    openingHours: Array.isArray(candidate.openingHours) && candidate.openingHours.length > 0
      ? [...new Set(candidate.openingHours.filter((item): item is string => typeof item === "string" && isValidHour(item)))]
      : [...DEFAULT_SCHEDULE.openingHours],
    closedWeekdays: Array.isArray(candidate.closedWeekdays)
      ? [...new Set(candidate.closedWeekdays.filter((item): item is number => typeof item === "number" && Number.isInteger(item) && item >= 0 && item <= 6))]
      : [...DEFAULT_SCHEDULE.closedWeekdays],
    holidays: Array.isArray(candidate.holidays)
      ? [...new Set(candidate.holidays.filter((item): item is string => typeof item === "string"))]
      : [...DEFAULT_SCHEDULE.holidays],
  };
}

export function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isHoliday(date: Date, schedule: BookingSchedule = DEFAULT_SCHEDULE) {
  return schedule.holidays.includes(dateKey(date));
}

export function isDateBookable(date: Date, schedule: BookingSchedule = DEFAULT_SCHEDULE) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const normalized = new Date(date);
  normalized.setHours(0, 0, 0, 0);

  if (Number.isNaN(normalized.getTime())) return false;
  if (normalized < today) return false;
  if (schedule.closedWeekdays.includes(date.getDay())) return false;
  if (isHoliday(date, schedule)) return false;
  return true;
}

export function getOpeningHours(date: Date, schedule: BookingSchedule = DEFAULT_SCHEDULE) {
  return isDateBookable(date, schedule) ? schedule.openingHours : [];
}
