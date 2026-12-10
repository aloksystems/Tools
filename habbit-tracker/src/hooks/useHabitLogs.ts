"use client";

import { useCallback, useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
  doc,
  setDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/store/useToast";
import { formatDate, monthDays } from "@/lib/dateHelpers";
import type { HabitLog, HabitStatus } from "@/types";

const logKey = (habitId: string, date: string) => `${habitId}_${date}`;

export function useHabitLogs(uid: string | undefined, year: number, month: number) {
  const [logs, setLogs] = useState<Record<string, HabitLog>>({});
  const [screenTimes, setScreenTimes] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const toast = useToast((s) => s.push);

  useEffect(() => {
    if (!db || !uid) return;

    const days = monthDays(year, month);
    const first = formatDate(year, month, 1);
    const last = formatDate(year, month, days[days.length - 1]);

    const logsQuery = query(
      collection(db, "users", uid, "habitLogs"),
      where("date", ">=", first),
      where("date", "<=", last),
    );
    const screenQuery = query(
      collection(db, "users", uid, "screenTimes"),
      where("date", ">=", first),
      where("date", "<=", last),
    );

    const unsubLogs = onSnapshot(
      logsQuery,
      (snap) => {
        const map: Record<string, HabitLog> = {};
        snap.docs.forEach((d) => {
          const data = d.data() as Omit<HabitLog, "habitId"> & { habitId: string };
          map[logKey(data.habitId, data.date)] = {
            habitId: data.habitId,
            date: data.date,
            status: data.status ?? null,
            screenTime: data.screenTime ?? 0,
          };
        });
        setLogs(map);
        setError(false);
        setLoading(false);
      },
      (err) => {
        console.error("logs load error", err);
        setError(true);
        setLoading(false);
        toast("Could not load habit data", "error");
      },
    );

    const unsubScreen = onSnapshot(
      screenQuery,
      (snap) => {
        const times: Record<string, number> = {};
        snap.docs.forEach((d) => {
          const data = d.data() as { date: string; minutes?: number };
          times[data.date] = data.minutes ?? 0;
        });
        setScreenTimes(times);
      },
      (err) => {
        console.error("screen times load error", err);
        toast("Could not load screen time", "error");
      },
    );

    return () => {
      unsubLogs();
      unsubScreen();
    };
  }, [uid, year, month, toast]);

  const updateStatus = useCallback(
    async (habitId: string, date: string, status: HabitStatus) => {
      if (!db || !uid) return;
      try {
        await setDoc(
          doc(db, "users", uid, "habitLogs", logKey(habitId, date)),
          { habitId, date, status },
          { merge: true },
        );
      } catch (err) {
        console.error("update status failed", err);
        toast("Could not save change", "error");
      }
    },
    [uid, toast],
  );

  const updateScreenTime = useCallback(
    async (date: string, minutes: number) => {
      if (!db || !uid) return;
      try {
        await setDoc(
          doc(db, "users", uid, "screenTimes", date),
          { date, minutes },
          { merge: true },
        );
      } catch (err) {
        console.error("update screen time failed", err);
        toast("Could not save screen time", "error");
      }
    },
    [uid, toast],
  );

  return { logs, screenTimes, loading, error, updateStatus, updateScreenTime };
}
