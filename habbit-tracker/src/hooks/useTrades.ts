"use client";

import { useCallback, useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  addDoc,
  deleteDoc,
  updateDoc,
  doc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/store/useToast";
import type { Trade } from "@/types";

const tradesCol = (uid: string) => collection(db!, "users", uid, "trades");

/** Firestore rejects undefined values — drop any keys whose value is undefined. */
function clean<T extends object>(obj: T): Partial<T> {
  const out: Record<string, unknown> = {};
  (Object.keys(obj) as (keyof T)[]).forEach((k) => {
    if (obj[k] !== undefined) out[k as string] = obj[k];
  });
  return out as Partial<T>;
}

export function useTrades(uid?: string) {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const toast = useToast((s) => s.push);

  useEffect(() => {
    if (!db || !uid) return;
    const q = query(tradesCol(uid), orderBy("dateTime", "desc"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setTrades(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Trade));
        setError(false);
        setLoading(false);
      },
      (err) => {
        console.error("trades load error", err);
        setError(true);
        setLoading(false);
        toast("Could not load trades", "error");
      },
    );
    return unsub;
  }, [uid, toast]);

  const addTrade = useCallback(
    async (data: Omit<Trade, "id">) => {
      if (!db || !uid) return;
      try {
        await addDoc(tradesCol(uid), clean(data));
      } catch (err) {
        console.error("add trade failed", err);
        toast("Could not add trade", "error");
      }
    },
    [uid, toast],
  );

  const updateTrade = useCallback(
    async (id: string, data: Partial<Trade>) => {
      if (!db || !uid) return;
      try {
        await updateDoc(doc(tradesCol(uid), id), clean(data));
      } catch (err) {
        console.error("update trade failed", err);
        toast("Could not save trade", "error");
      }
    },
    [uid, toast],
  );

  const removeTrade = useCallback(
    async (id: string) => {
      if (!db || !uid) return;
      try {
        await deleteDoc(doc(tradesCol(uid), id));
      } catch (err) {
        console.error("remove trade failed", err);
        toast("Could not delete trade", "error");
      }
    },
    [uid, toast],
  );

  return { trades, loading, error, addTrade, updateTrade, removeTrade };
}
