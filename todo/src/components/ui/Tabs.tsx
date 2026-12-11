"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

export interface TabItem {
  key: string;
  label: string;
  icon?: ReactNode;
}

interface TabsProps {
  items: TabItem[];
  active: string;
  onChange: (key: string) => void;
  className?: string;
}

export default function Tabs({ items, active, onChange, className = "" }: TabsProps) {
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    // After navigation the tab strip re-mounts at scroll position 0.
    // Bring the active tab back into view so the menu never "slides" to the start.
    const activeTab = navRef.current?.querySelector<HTMLButtonElement>(".tab-active");
    activeTab?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [active]);

  return (
    <nav ref={navRef} className={`tabs ${className}`} aria-label="Workspace tabs">
      {items.map((item) => {
        const isActive = item.key === active;
        return (
          <button
            key={item.key}
            type="button"
            className={`tab${isActive ? " tab-active" : ""}`}
            aria-current={isActive ? "page" : undefined}
            onClick={() => onChange(item.key)}
          >
            {item.icon && (
              <span className="tab-icon" aria-hidden="true">{item.icon}</span>
            )}
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
