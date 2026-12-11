import { Priority } from "@/types/task";

export const PRIORITY_CONFIG: Record<
  Priority,
  {
    label: string;
    color: string;
    bgColor: string;
    borderColor: string;
    cardBg: string;
    cardBorder: string;
    accentColor: string;
  }
> = {
  low: {
    label: "Low",
    color: "text-emerald-700",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    cardBg: "bg-emerald-50/30",
    cardBorder: "border-l-emerald-400",
    accentColor: "bg-emerald-500",
  },
  medium: {
    label: "Medium",
    color: "text-amber-700",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    cardBg: "bg-amber-50/30",
    cardBorder: "border-l-amber-400",
    accentColor: "bg-amber-500",
  },
  high: {
    label: "High",
    color: "text-rose-700",
    bgColor: "bg-rose-50",
    borderColor: "border-rose-200",
    cardBg: "bg-rose-50/30",
    cardBorder: "border-l-rose-400",
    accentColor: "bg-rose-500",
  },
};

export const PRIORITY_ORDER: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};
