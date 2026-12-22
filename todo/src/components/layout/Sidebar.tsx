"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  CheckSquare,
  ChevronUp,
  FileCode2,
  Inbox,
  KeyRound,
  Link2,
  Lock,
  LogOut,
  Moon,
  Plus,
  StickyNote,
  Sun,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTasks } from "@/hooks/useTasks";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import DeleteAccountDialog from "@/components/ui/DeleteAccountDialog";

const projectPalette = ["#14b8a6", "#17a673", "#c9860a", "#d9485f", "#0e9dc2", "#8b5cf6"];

type NavItem = { key: string; label: string; href: string; icon: typeof Inbox };

const TASK_VIEWS: NavItem[] = [
  { key: "inbox", label: "Inbox", href: "/inbox", icon: Inbox },
  { key: "today", label: "Today", href: "/today", icon: CalendarDays },
  { key: "upcoming", label: "Upcoming", href: "/upcoming", icon: CalendarClock },
  { key: "completed", label: "Completed", href: "/completed", icon: CheckCircle2 },
];

const TOOLS: NavItem[] = [
  { key: "apis", label: "APIs", href: "/apis", icon: KeyRound },
  { key: "links", label: "Links", href: "/links", icon: Link2 },
  { key: "vault", label: "Vault", href: "/vault", icon: Lock },
  { key: "env", label: "Env", href: "/env", icon: FileCode2 },
  { key: "notes", label: "Notes", href: "/notes", icon: StickyNote },
];

function todayIso() {
  const d = new Date();
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

function projectColor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return projectPalette[h % projectPalette.length];
}

interface SidebarProps {
  menuOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ menuOpen, onClose }: SidebarProps) {
  const { user, signOut, signOutAll } = useAuth();
  const { tasks } = useTasks();
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [confirmSignOutAll, setConfirmSignOutAll] = useState(false);
  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
  const [projectCreateOpen, setProjectCreateOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [creatingProject, setCreatingProject] = useState(false);
  const [projectError, setProjectError] = useState("");
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const isDark = window.localStorage.getItem("tasks.theme") === "dark";
      setDark(isDark);
      document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
    window.localStorage.setItem("tasks.theme", next ? "dark" : "light");
  };

  const projects = useMemo(() => {
    const map = new Map<string, { name: string; color: string; count: number }>();
    for (const t of tasks) {
      const name = t.project ? t.project.trim() : "";
      if (!name) continue;
      const entry = map.get(name) || { name, color: projectColor(name), count: 0 };
      entry.count += 1;
      map.set(name, entry);
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [tasks]);

  const counts = {
    inbox: tasks.filter((t) => !t.completed).length,
    today: tasks.filter(
      (t) => !t.completed && !!t.due_date && t.due_date.slice(0, 10) <= todayIso()
    ).length,
    upcoming: tasks.filter(
      (t) => !t.completed && !!t.due_date && t.due_date.slice(0, 10) > todayIso()
    ).length,
    completed: tasks.filter((t) => t.completed).length,
  };

  // Close the account dropdown on outside click / Esc.
  useEffect(() => {
    if (!accountMenuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAccountMenuOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [accountMenuOpen]);

  const handleSignOut = async () => {
    setConfirmSignOut(false);
    await signOut();
    router.replace("/login");
  };

  const handleSignOutAll = async () => {
    setConfirmSignOutAll(false);
    await signOutAll();
    router.replace("/login");
  };

  const activeProject = pathname.startsWith("/projects/")
    ? decodeURIComponent(pathname.split("/").pop() ?? "")
    : null;
  const toolActive = TOOLS.find((t) => pathname === t.href)?.key;

  return (
    <>
      <aside className={"sidebar" + (menuOpen ? " open" : "")}>
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-mark" aria-hidden="true">
              <CheckSquare size={17} />
            </span>
            <span className="logo-text">Task Manager</span>
          </div>
          <button
            className="icon-btn theme-toggle"
            onClick={toggleTheme}
            title="Toggle theme"
            aria-label="Toggle theme"
          >
            <span className="icon-sun">
              <Sun size={16} />
            </span>
            <span className="icon-moon">
              <Moon size={16} />
            </span>
          </button>
        </div>

        <nav className="nav" aria-label="Task views">
          {TASK_VIEWS.map((item) => {
            const Icon = item.icon;
            const isPage = !activeProject && pathname === item.href;
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={onClose}
                className="nav-item"
                aria-current={isPage ? "page" : undefined}
              >
                <span className="nav-icon" aria-hidden="true">
                  <Icon size={17} />
                </span>
                <span>{item.label}</span>
                <span className="nav-count">{counts[item.key as keyof typeof counts]}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-section">
          <div className="sidebar-section-header">
            <span>Projects</span>
            <button
              type="button"
              className="icon-btn icon-btn-sm"
              onClick={() => {
                setProjectCreateOpen((v) => !v);
                setProjectError("");
                setNewProjectName("");
              }}
              title="New project"
              aria-label="New project"
              aria-expanded={projectCreateOpen}
              disabled={creatingProject}
            >
              <Plus size={16} />
            </button>
          </div>

          {projectCreateOpen && (
            <form
              className="project-create-form"
              onSubmit={(e: FormEvent) => {
                e.preventDefault();
                const name = newProjectName.trim();
                if (!name) {
                  setProjectError("Enter a project name.");
                  return;
                }
                setCreatingProject(true);
                setProjectError("");
                setProjectCreateOpen(false);
                onClose();
                router.push(`/projects/${encodeURIComponent(name)}`);
                setCreatingProject(false);
                setNewProjectName("");
              }}
            >
              <input
                autoFocus
                value={newProjectName}
                onChange={(e) => {
                  setNewProjectName(e.target.value);
                  if (projectError) setProjectError("");
                }}
                placeholder="Project name"
                maxLength={80}
                aria-label="New project name"
              />
              {projectError && <p className="project-create-error">{projectError}</p>}
              <div className="project-create-actions">
                <button type="submit" className="btn btn-primary btn-sm" disabled={creatingProject}>
                  {creatingProject ? "Creating…" : "Create"}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setProjectCreateOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="project-list">
            {projects.map((p) => (
              <Link
                key={p.name}
                href={`/projects/${encodeURIComponent(p.name)}`}
                onClick={onClose}
                className={"project-item" + (activeProject === p.name ? " active" : "")}
              >
                <span className="project-dot" style={{ background: p.color }} />
                <span>{p.name}</span>
                <span className="project-count">{p.count}</span>
              </Link>
            ))}
            {projects.length === 0 && (
              <p style={{ padding: "6px 10px", fontSize: ".84rem", color: "var(--text-3)" }}>
                Create a project from New task.
              </p>
            )}
          </div>
        </div>

        <nav className="nav" aria-label="Tools">
          {TOOLS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={onClose}
                className="nav-item"
                aria-current={toolActive === item.key ? "page" : undefined}
              >
                <span className="nav-icon" aria-hidden="true">
                  <Icon size={17} />
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="account-profile">
            <span className="account-avatar" aria-hidden="true">
              {(user?.email || "U").slice(0, 1).toUpperCase()}
            </span>
            <span className="account-meta">
              <span className="account-email">{user?.email}</span>
              <span className="account-status">Signed in</span>
            </span>
          </div>

          <div className="account-menu-wrap" ref={accountMenuRef}>
            <button
              type="button"
              className="btn btn-ghost btn-sm account-menu-trigger"
              aria-haspopup="menu"
              aria-expanded={accountMenuOpen}
              onClick={() => setAccountMenuOpen((v) => !v)}
            >
              <span className="account-menu-trigger-label">
                <LogOut size={14} /> Account
              </span>
              <ChevronUp size={14} className={"account-menu-chevron" + (accountMenuOpen ? " open" : "")} />
            </button>

            {accountMenuOpen && (
              <div className="account-menu" role="menu" aria-label="Account actions">
                <button
                  type="button"
                  role="menuitem"
                  className="account-action-link"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    setConfirmSignOut(true);
                  }}
                >
                  <LogOut size={13} /> Sign out (this device)
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="account-action-link"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    setConfirmSignOutAll(true);
                  }}
                >
                  <LogOut size={13} /> Sign out of all devices
                </button>
                <div className="account-divider" />
                <button
                  type="button"
                  role="menuitem"
                  className="account-action-link danger"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    setDeleteAccountOpen(true);
                  }}
                >
                  <Trash2 size={13} /> Delete account
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {menuOpen && (
        <button className="sidebar-backdrop" aria-label="Close menu" onClick={onClose} />
      )}

      <ConfirmDialog
        isOpen={confirmSignOut}
        title="Sign out?"
        message="Are you sure you want to sign out?"
        confirmLabel="Sign out"
        variant="danger"
        onCancel={() => setConfirmSignOut(false)}
        onConfirm={() => {
          void handleSignOut();
        }}
      />

      <ConfirmDialog
        isOpen={confirmSignOutAll}
        title="Sign out everywhere?"
        message="This signs you out of your account on every device."
        confirmLabel="Sign out everywhere"
        variant="danger"
        onCancel={() => setConfirmSignOutAll(false)}
        onConfirm={() => {
          void handleSignOutAll();
        }}
      />

      <DeleteAccountDialog open={deleteAccountOpen} onClose={() => setDeleteAccountOpen(false)} />
    </>
  );
}
