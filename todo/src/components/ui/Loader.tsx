"use client";

import { Loader2 } from "lucide-react";

interface LoaderProps {
  /** Optional label shown under the spinner. */
  label?: string;
  /** Vertical padding preset. */
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZES = {
  sm: { icon: 20, pad: "py-8" },
  md: { icon: 28, pad: "py-14" },
  lg: { icon: 36, pad: "py-20" },
} as const;

/**
 * Centered loading spinner used while a panel's data is being fetched.
 * Replaces the old skeleton placeholders with a single, calm animation.
 */
export default function Loader({ label = "Loading…", size = "md", className = "" }: LoaderProps) {
  const { icon, pad } = SIZES[size];
  return (
    <div className={`loader-state ${pad} ${className}`} role="status" aria-live="polite">
      <span className="loader-ring" aria-hidden="true">
        <Loader2 size={icon} />
      </span>
      {label && <span className="loader-label">{label}</span>}
    </div>
  );
}
