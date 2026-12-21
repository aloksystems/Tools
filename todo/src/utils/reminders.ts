export type ReminderMap = Record<string, string>;

export const REMINDERS_KEY = "tasks.reminders";
export const REMINDERS_CHANGED_EVENT = "tasks:reminders-changed";

export function loadReminders(): ReminderMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(REMINDERS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    const out: ReminderMap = {};
    for (const [id, value] of Object.entries(parsed)) {
      if (typeof value === "string" && !Number.isNaN(new Date(value).getTime())) out[id] = value;
    }
    return out;
  } catch {
    return {};
  }
}

export function saveReminders(map: ReminderMap) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REMINDERS_KEY, JSON.stringify(map));
  } catch {
    // Storage may be unavailable (private mode / quota); reminders stay in memory.
  }
  window.dispatchEvent(new CustomEvent(REMINDERS_CHANGED_EVENT));
}

export function setReminder(taskId: string, iso: string | null) {
  const map = loadReminders();
  if (iso) map[taskId] = iso;
  else delete map[taskId];
  saveReminders(map);
  return map;
}

export function clearRemindersFor(taskIds: string[]) {
  if (!taskIds.length) return;
  const map = loadReminders();
  let changed = false;
  for (const id of taskIds) {
    if (id in map) {
      delete map[id];
      changed = true;
    }
  }
  if (changed) saveReminders(map);
}

export function toLocalInputValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromLocalInputValue(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export function formatReminder(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  const time = date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  if (sameDay) return `Today, ${time}`;
  return `${date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}, ${time}`;
}

export function defaultReminderTime() {
  const date = new Date();
  date.setMinutes(date.getMinutes() + 30, 0, 0);
  return date;
}

export function notificationPermission(): NotificationPermission | "unsupported" {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission | "unsupported"> {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  if (Notification.permission === "granted") return "granted";
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export async function showTaskNotification(title: string, body: string, taskId: string) {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission !== "granted") return false;

  const options: NotificationOptions = {
    body,
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    tag: `task-reminder-${taskId}`,
    data: { taskId, url: "/inbox" },
  };

  try {
    if ("serviceWorker" in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        await registration.showNotification(title, options);
        return true;
      }
    }
    new Notification(title, options);
    return true;
  } catch {
    return false;
  }
}
