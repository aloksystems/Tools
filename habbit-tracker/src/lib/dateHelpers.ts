import { getDaysInMonth } from "date-fns";

/** Returns [1, 2, ..., daysInMonth] for the given 0-based month. */
export function monthDays(year: number, month: number): number[] {
  const count = getDaysInMonth(new Date(year, month, 1));
  return Array.from({ length: count }, (_, i) => i + 1);
}

/** Zero-padded YYYY-MM-DD for a given day in a month. */
export function formatDate(year: number, month: number, day: number): string {
  const mm = String(month + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

/** Human label like "January 2026". */
export function monthLabel(year: number, month: number): string {
  const names = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  return `${names[month]} ${year}`;
}

/** Weekday short name for a date. */
export function weekdayLabel(year: number, month: number, day: number): string {
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return names[new Date(year, month, day).getDay()];
}
