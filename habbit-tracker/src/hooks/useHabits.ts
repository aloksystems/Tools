"use client";

import { useCallback, useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  doc,
  query,
  orderBy,
  writeBatch,
  where,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/store/useToast";
import type { Habit } from "@/types";

const habitsCol = (uid: string) => collection(db!, "users", uid, "habits");

export function useHabits(uid?: string) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const toast = useToast((s) => s.push);

  useEffect(() => {
    if (!db || !uid) return;
    const q = query(habitsCol(uid), orderBy("createdAt", "asc"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setHabits(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Habit));
        setError(false);
        setLoading(false);
      },
      (err) => {
        console.error("habits load error", err);
        setError(true);
        setLoading(false);
        toast("Could not load habits", "error");
      },
    );
    return unsub;
  }, [uid, toast]);

  const addHabit = useCallback(
    async (name: string) => {
      if (!db || !uid) return;
      try {
        await addDoc(habitsCol(uid), { name: name.trim(), createdAt: Date.now() });
      } catch (err) {
        console.error("add habit failed", err);
        toast("Could not add habit", "error");
      }
    },
    [uid, toast],
  );

  const renameHabit = useCallback(
    async (id: string, name: string) => {
      if (!db || !uid) return;
      try {
        await updateDoc(doc(habitsCol(uid), id), { name: name.trim() });
      } catch (err) {
        console.error("rename habit failed", err);
        toast("Could not rename habit", "error");
      }
    },
    [uid, toast],
  );

  const removeHabit = useCallback(
    async (id: string) => {
      if (!db || !uid) return;
      try {
        const batch = writeBatch(db);
        batch.delete(doc(habitsCol(uid), id));

        const logsQuery = query(
          collection(db, "users", uid, "habitLogs"),
          where("habitId", "==", id),
        );
        const snap = await getDocs(logsQuery);
        snap.docs.forEach((d) => batch.delete(d.ref));

        await batch.commit();
      } catch (err) {
        console.error("remove habit failed", err);
        toast("Could not delete habit", "error");
      }
    },
    [uid, toast],
  );

  return { habits, loading, error, addHabit, renameHabit, removeHabit };
}
