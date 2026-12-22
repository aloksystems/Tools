"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import type { ReactNode } from "react";
import { CheckSquare, Menu } from "lucide-react";
import { TasksProvider } from "@/context/TasksContext";
import Sidebar from "@/components/layout/Sidebar";
import ApiConfigs from "@/components/api/ApiConfigs";
import SavedLinks from "@/components/links/SavedLinks";
import Vault from "@/components/vault/Vault";
import EnvVars from "@/components/env/EnvVars";
import PromptLibrary from "@/components/prompts/PromptLibrary";
import ReminderScheduler from "@/components/todo/ReminderScheduler";

interface WorkspaceShellProps {
  taskContent: ReactNode;
  defaultTab?: string;
}

const TAB_ROUTES: Record<string, string> = {
  tasks: "/inbox",
  apis: "/apis",
  links: "/links",
  vault: "/vault",
  env: "/env",
  prompts: "/notes",
};

const ROUTE_TABS: Record<string, string> = Object.fromEntries(
  Object.entries(TAB_ROUTES).map(([tab, route]) => [route, tab])
);

export default function WorkspaceShell({ taskContent, defaultTab = "tasks" }: WorkspaceShellProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile drawer on route change and on Esc.
  useEffect(() => {
    setMenuOpen(false); // eslint-disable-line react-hooks/set-state-in-effect
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const active = ROUTE_TABS[pathname ?? ""] ?? defaultTab;

  return (
    <TasksProvider>
    <ReminderScheduler />
    <div className="app">
      <Sidebar menuOpen={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="workspace-shell">
        <header className="mobile-topbar">
          <button
            type="button"
            className="icon-btn topbar-menu-toggle"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={20} />
          </button>
          <Link href="/inbox" className="topbar-brand" onClick={() => setMenuOpen(false)}>
            <span className="logo-mark" aria-hidden="true">
              <CheckSquare size={17} />
            </span>
            <span className="logo-text">Task Manager</span>
          </Link>
        </header>

        <div className="workspace-body">
          <div className="workspace-panel" hidden={active !== "tasks"}>
            {taskContent}
          </div>
          <div className="workspace-panel" hidden={active !== "apis"}>
            <ApiConfigs />
          </div>
          <div className="workspace-panel" hidden={active !== "links"}>
            <SavedLinks />
          </div>
          <div className="workspace-panel" hidden={active !== "vault"}>
            <Vault />
          </div>
          <div className="workspace-panel" hidden={active !== "env"}>
            <EnvVars />
          </div>
          <div className="workspace-panel" hidden={active !== "prompts"}>
            <PromptLibrary />
          </div>
        </div>
      </div>
    </div>
    </TasksProvider>
  );
}
