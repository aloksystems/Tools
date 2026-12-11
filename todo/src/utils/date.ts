import {
  format,
  isToday,
  isTomorrow,
  isPast,
  parseISO,
  isValid,
} from "date-fns";

export function formatDueDate(dateString: string | null): string {
  if (!dateString) return "";
  const date = parseISO(dateString);
  if (!isValid(date)) return "";

  if (isToday(date)) return "Today";
  if (isTomorrow(date)) return "Tomorrow";
  if (isPast(date)) return format(date, "MMM d, yyyy");
  return format(date, "MMM d, yyyy");
}

export function isOverdue(dateString: string | null): boolean {
  if (!dateString) return false;
  const date = parseISO(dateString);
  if (!isValid(date)) return false;
  return isPast(date) && !isToday(date);
}

export function toISOString(date: Date): string {
  return date.toISOString();
}

export function formatRelativeDate(dateString: string | null): {
  text: string;
  isOverdue: boolean;
} {
  if (!dateString) return { text: "", isOverdue: false };
  const date = parseISO(dateString);
  if (!isValid(date)) return { text: "", isOverdue: false };

  const overdue = isPast(date) && !isToday(date);
  return {
    text: formatDueDate(dateString),
    isOverdue: overdue,
  };
}
