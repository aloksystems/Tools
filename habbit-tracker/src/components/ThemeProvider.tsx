"use client";

import { useEffect } from "react";
import { useStore } from "@/store/useStore";

// Some styles are inherently light-only or dark-only.
const FORCED_MODE: Record<string, "light" | "dark"> = {
  neo: "light",
  editorial: "light",
  glass: "dark",
  cyber: "dark",
  luxe: "dark",
};

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useStore((s) => s.theme);
  const mode = useStore((s) => s.mode);

  useEffect(() => {
    const root = document.documentElement;
    const effectiveMode = FORCED_MODE[theme] || mode;
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-mode", effectiveMode);
    // keep inline style light/dark color-scheme in sync
    root.style.colorScheme = effectiveMode;
  }, [theme, mode]);

  return <>{children}</>;
}
