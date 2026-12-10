import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MonthState } from "@/types";

export type ThemeId =
  | "modern"
  | "neo"
  | "glass"
  | "editorial"
  | "cyber"
  | "luxe";
export type Mode = "light" | "dark";

export const THEMES: { id: ThemeId; label: string }[] = [
  { id: "modern", label: "Modern" },
  { id: "neo", label: "Neo Brutalist" },
  { id: "glass", label: "Glass" },
  { id: "editorial", label: "Editorial" },
  { id: "cyber", label: "Cyberpunk" },
  { id: "luxe", label: "Midnight Gold" },
];

interface AppState {
  currentMonth: MonthState;
  setCurrentMonth: (m: MonthState) => void;
  theme: ThemeId;
  mode: Mode;
  setTheme: (t: ThemeId) => void;
  setMode: (m: Mode) => void;
  toggleMode: () => void;
}

const now = new Date();

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      currentMonth: { year: now.getFullYear(), month: now.getMonth() },
      setCurrentMonth: (m) => set({ currentMonth: m }),
      theme: "modern",
      mode: "light",
      setTheme: (t) => set({ theme: t }),
      setMode: (m) => set({ mode: m }),
      toggleMode: () =>
        set((s) => ({ mode: s.mode === "light" ? "dark" : "light" })),
    }),
    {
      name: "habits-prefs",
      partialize: (s) => ({ theme: s.theme, mode: s.mode }),
      version: 1,
      migrate: (persisted) => {
        const s = persisted as { theme?: string; mode?: Mode };
        const valid = ["modern", "neo", "glass", "editorial", "cyber", "luxe"];
        if (s.theme && !valid.includes(s.theme)) s.theme = "modern";
        return s;
      },
    },
  ),
);
