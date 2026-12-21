"use client";

import { useEffect, useRef } from "react";
import { useTasks } from "@/hooks/useTasks";
import { useToast } from "@/components/ui/Toast";
import {
  REMINDERS_CHANGED_EVENT,
  clearRemindersFor,
  loadReminders,
  showTaskNotification,
} from "@/utils/reminders";

const FIRED_KEY = "tasks.reminders.fired";
const MAX_TIMEOUT = 2_147_483_647;

function loadFired(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(FIRED_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveFired(fired: Record<string, string>) {
  try {
    window.localStorage.setItem(FIRED_KEY, JSON.stringify(fired));
  } catch {
    // ignore storage failures
  }
}

export default function ReminderScheduler() {
  const { tasks } = useTasks();
  const { addToast } = useToast();
  const tasksRef = useRef(tasks);
  const timersRef = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  useEffect(() => {
    const timers = timersRef.current;

    const fire = (taskId: string, iso: string) => {
      const fired = loadFired();
      if (fired[taskId] === iso) return;
      const task = tasksRef.current.find((t) => t.id === taskId);
      if (!task || task.completed) return;

      fired[taskId] = iso;
      saveFired(fired);

      const body = task.description?.trim() || "Your task reminder is due.";
      void showTaskNotification(`⏰ ${task.title}`, body, taskId);
      addToast(`Reminder: ${task.title}`, "info");
    };

    const schedule = () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();

      const reminders = loadReminders();
      const now = Date.now();
      const fired = loadFired();
      const activeIds = new Set(tasksRef.current.map((t) => t.id));

      // Drop reminders for tasks that no longer exist.
      const stale = Object.keys(reminders).filter((id) => !activeIds.has(id));
      if (stale.length) clearRemindersFor(stale);

      for (const [taskId, iso] of Object.entries(reminders)) {
        const task = tasksRef.current.find((t) => t.id === taskId);
        if (!task || task.completed) continue;
        if (fired[taskId] === iso) continue;

        const due = new Date(iso).getTime();
        if (Number.isNaN(due)) continue;

        const delay = due - now;
        if (delay <= 0) {
          fire(taskId, iso);
          continue;
        }
        if (delay > MAX_TIMEOUT) continue;

        const timer = setTimeout(() => {
          timers.delete(taskId);
          fire(taskId, iso);
        }, delay);
        timers.set(taskId, timer);
      }
    };

    schedule();

    const onStorage = (event: StorageEvent) => {
      if (event.key === "tasks.reminders" || event.key === null) schedule();
    };
    const onChanged = () => schedule();

    window.addEventListener("storage", onStorage);
    window.addEventListener(REMINDERS_CHANGED_EVENT, onChanged);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(REMINDERS_CHANGED_EVENT, onChanged);
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, [tasks, addToast]);

  return null;
}
