"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTasks } from "@/hooks/useTasks";
import { Task, TaskFormData, Priority } from "@/types/task";
import { useToast } from "@/components/ui/Toast";
import SubtaskList from "@/components/todo/SubtaskList";
import { Bell, BellOff, Search } from "lucide-react";
import { getCompletedTasks, selectTasks } from "@/utils/task-views.mjs";
import {
  REMINDERS_CHANGED_EVENT,
  clearRemindersFor,
  defaultReminderTime,
  formatReminder,
  fromLocalInputValue,
  loadReminders,
  notificationPermission,
  requestNotificationPermission,
  setReminder,
  toLocalInputValue,
  type ReminderMap,
} from "@/utils/reminders";

type Filter = "all" | "active" | "completed";
type Sort = "manual" | "created" | "due" | "priority" | "alpha";

const badgeClass: Record<Priority, string> = { high: "badge-high", medium: "badge-medium", low: "badge-low" };
const projectPalette = ["#14b8a6", "#17a673", "#c9860a", "#d9485f", "#0e9dc2", "#8b5cf6"];

export type TaskView = "inbox" | "today" | "upcoming" | "completed";

function todayIso() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function formatDue(value: string) {
  if (!value) return "";
  if (value === todayIso()) return "Today";
  return new Date(value + "T00:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function dueClass(value: string) {
  if (value < todayIso()) return "overdue";
  if (value === todayIso()) return "today";
  return "";
}

function projectColor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return projectPalette[h % projectPalette.length];
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const sp = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const CheckSquareIcon = () => (
  <svg {...sp} strokeWidth={2.2}>
    <path d="M9 11l3 3 8-8" />
    <path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9" />
  </svg>
);
const InboxIcon = () => (
  <svg {...sp}>
    <path d="M22 12h-6l-2 3h-4l-2-3H2" />
    <path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1Z" />
  </svg>
);
const CalendarIcon = () => (
  <svg {...sp}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);
const CalendarDotsIcon = () => (
  <svg {...sp}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
  </svg>
);
const CompletedIcon = () => (
  <svg {...sp}>
    <path d="M22 11.1V12a10 10 0 1 1-5.9-9.1" />
    <path d="M22 4 12 14l-3-3" />
  </svg>
);
const FolderIcon = () => (
  <svg {...sp}>
    <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
  </svg>
);
const SearchIcon = () => (
  <svg {...sp}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);
const PlusIcon = () => (
  <svg {...sp} strokeWidth={2.2}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
const CloseIcon = () => (
  <svg {...sp}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);
const EditIcon = () => (
  <svg {...sp}>
    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
  </svg>
);
const TrashIcon = () => (
  <svg {...sp}>
    <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);

type ProjectEntry = { name: string; color: string; count: number; done: number };

export default function TaskList({ initialView = "inbox", initialProject = null }: { initialView?: TaskView; initialProject?: string | null }) {
  const { tasks, loading, error, createTask, updateTask, deleteTask, toggleComplete, addSubtask, toggleSubtask, deleteSubtask, updateSubtask } = useTasks();
  const { addToast } = useToast();
  const router = useRouter();

  const view = initialView;
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("manual");
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickTitle, setQuickTitle] = useState("");
  const [editing, setEditing] = useState<Task | null>(null);
  const [isEditingDetail, setIsEditingDetail] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [clearCompletedOpen, setClearCompletedOpen] = useState(false);
  const [subtaskDrafts, setSubtaskDrafts] = useState<string[]>([]);
  const [newTaskProjectName, setNewTaskProjectName] = useState("");
  const activeProject = initialProject;
  const [detail, setDetail] = useState<TaskFormData>({ title: "", description: "", priority: "medium", due_date: "" });
  const [reminders, setRemindersState] = useState<ReminderMap>({});
  const [reminderInput, setReminderInput] = useState("");
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | "unsupported">("default");
  const quickInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const sync = () => {
      setRemindersState(loadReminders());
      setNotifPermission(notificationPermission());
    };
    const frame = window.requestAnimationFrame(sync);
    window.addEventListener(REMINDERS_CHANGED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener(REMINDERS_CHANGED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target?.isContentEditable;
      const mod = event.ctrlKey || event.metaKey || event.altKey;
      if (typing || mod) return;
      if (event.key === "/") {
        event.preventDefault();
        setSearchOpen(true);
        window.setTimeout(() => searchInputRef.current?.focus(), 0);
      } else if (event.key.toLowerCase() === "n") {
        event.preventDefault();
        setDetail({ title: "", description: "", priority: "medium", due_date: "", project: activeProject || "" });
        setSubtaskDrafts([]);
        setNewTaskProjectName("");
        setNewTaskOpen(true);
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [activeProject]);

  useEffect(() => {
    if (error) addToast(error, "error");
  }, [error, addToast]);

  const projects = useMemo(() => {
    const map = new Map<string, ProjectEntry>();
    for (const t of tasks) {
      const name = t.project ? t.project.trim() : "";
      if (!name) continue;
      const entry = map.get(name) || { name, color: projectColor(name), count: 0, done: 0 };
      entry.count += 1;
      if (t.completed) entry.done += 1;
      map.set(name, entry);
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [tasks]);

  const visibleTasks = useMemo(() => selectTasks(tasks, {
    view,
    filter,
    search,
    sort,
    activeProject,
    today: todayIso(),
  }), [tasks, view, filter, search, sort, activeProject]);

  const completedCount = getCompletedTasks(tasks).length;
  const done = visibleTasks.filter((t) => t.completed).length;
  const active = visibleTasks.length - done;
  const summary = visibleTasks.length + " task" + (visibleTasks.length !== 1 ? "s" : "") + " · " + active + " active · " + done + " done";

  const title = activeProject || (view === "inbox" ? "Inbox" : cap(view));
  const subtitle =
    activeProject ? "Tasks in this project." : view === "inbox" ? "Capture everything here." : view === "today" ? "What needs your attention today." : view === "upcoming" ? "Plan ahead." : "Everything you've finished.";

  const clearCompleted = async () => {
    const completedTasks = getCompletedTasks(tasks);
    for (const task of completedTasks) {
      const result = await deleteTask(task.id);
      if (result.error) {
        addToast(`Some completed tasks could not be deleted: ${result.error}`, "error");
        return;
      }
    }
    clearRemindersFor(completedTasks.map((task) => task.id));
    setRemindersState(loadReminders());
    addToast(`Cleared ${completedTasks.length} completed task${completedTasks.length === 1 ? "" : "s"}`, "success");
  };

  const submitQuickTask = async (event: FormEvent) => {
    event.preventDefault();
    const title = quickTitle.trim();
    if (!title) return;
    const result = await createTask({
      title,
      description: "",
      priority: "medium",
      due_date: view === "today" ? todayIso() : "",
      project: activeProject || undefined,
    });
    if ("error" in result) addToast(result.error, "error");
    else {
      setQuickTitle("");
      addToast("Task created", "success");
      router.refresh();
    }
  };

  const openDetail = (task: Task, edit = false) => {
    setEditing(task);
    setIsEditingDetail(edit);
    setDetail({ title: task.title, description: task.description || "", priority: task.priority, due_date: task.due_date ? task.due_date.slice(0, 10) : "", project: task.project || "" });
    const existing = loadReminders()[task.id];
    setReminderInput(existing ? toLocalInputValue(new Date(existing)) : "");
  };

  const enableNotifications = async () => {
    const result = await requestNotificationPermission();
    setNotifPermission(result);
    if (result === "granted") addToast("Notifications enabled", "success");
    else if (result === "denied") addToast("Notifications are blocked in your browser settings", "error");
    else if (result === "unsupported") addToast("This browser does not support notifications", "error");
  };

  const saveReminder = async (taskId: string, value: string) => {
    const iso = fromLocalInputValue(value);
    if (!iso) {
      setReminder(taskId, null);
      setRemindersState(loadReminders());
      addToast("Reminder removed", "info");
      return;
    }
    if (new Date(iso).getTime() <= Date.now()) {
      addToast("Pick a time in the future", "error");
      return;
    }
    setReminder(taskId, iso);
    setRemindersState(loadReminders());
    if (notificationPermission() === "default") {
      const result = await requestNotificationPermission();
      setNotifPermission(result);
    }
    addToast(`Reminder set for ${formatReminder(iso)}`, "success");
  };

  const removeReminder = (taskId: string) => {
    setReminder(taskId, null);
    setRemindersState(loadReminders());
    setReminderInput("");
    addToast("Reminder removed", "info");
  };

  const closeDetail = () => {
    setEditing(null);
    setIsEditingDetail(false);
  };

  const startEditingDetail = () => {
    if (!editing) return;
    setDetail({ title: editing.title, description: editing.description || "", priority: editing.priority, due_date: editing.due_date ? editing.due_date.slice(0, 10) : "", project: editing.project || "" });
    setIsEditingDetail(true);
  };

  const saveDetail = async () => {
    if (!editing || !detail.title.trim()) return;
    const result = await updateTask(editing.id, {
      title: detail.title.trim(),
      description: detail.description.trim(),
      priority: detail.priority,
      due_date: detail.due_date || null,
      project: detail.project || null,
    });
    if (result.error) addToast(result.error, "error");
    else {
      closeDetail();
      addToast("Task updated", "success");
    }
  };

  const removeTask = async (task: Task) => {
    const result = await deleteTask(task.id);
    if (result.error) addToast(result.error, "error");
    else {
      clearRemindersFor([task.id]);
      setRemindersState(loadReminders());
      addToast("Task deleted", "success");
    }
  };

  const confirmTaskDelete = async () => {
    if (!taskToDelete) return;
    const task = taskToDelete;
    setTaskToDelete(null);
    await removeTask(task);
  };

  const openNewTask = () => {
    setDetail({ title: "", description: "", priority: "medium", due_date: "", project: activeProject || "" });
    setSubtaskDrafts([]);
    setNewTaskProjectName("");
    setNewTaskOpen(true);
  };

  const saveNewTask = async (event: FormEvent) => {
    event.preventDefault();
    if (!detail.title.trim()) return;
    if (detail.project === "__create_project__" && !newTaskProjectName.trim()) return;
    const result = await createTask({
      title: detail.title.trim(),
      description: detail.description.trim(),
      priority: detail.priority,
      due_date: detail.due_date || "",
      project: detail.project === "__create_project__" ? newTaskProjectName.trim() : detail.project || undefined,
    });
    if ("error" in result) {
      addToast(result.error, "error");
    } else {
      let subtaskFailed = false;
      for (const title of subtaskDrafts.map((item) => item.trim()).filter(Boolean)) {
        const subtaskResult = await addSubtask(result.taskId, title);
        if (subtaskResult.error) {
          addToast(`Task saved, but a subtask could not be added: ${subtaskResult.error}`, "error");
          subtaskFailed = true;
          break;
        }
      }
      setNewTaskOpen(false);
      if (!subtaskFailed) addToast("Task created", "success");
      router.refresh();
    }
  };

  const navViews: { key: TaskView; label: string; href: string; icon: () => React.ReactNode }[] = [
    { key: "inbox", label: "Inbox", href: "/inbox", icon: () => <InboxIcon /> },
    { key: "today", label: "Today", href: "/today", icon: () => <CalendarIcon /> },
    { key: "upcoming", label: "Upcoming", href: "/upcoming", icon: () => <CalendarDotsIcon /> },
    { key: "completed", label: "Completed", href: "/completed", icon: () => <CompletedIcon /> },
  ];

  return (
    <>
      <main className="main">
        <header className="main-header">
          <div className="header-left">
            <span className="view-icon-badge" aria-hidden="true">
              {activeProject ? <FolderIcon /> : navViews.find((item) => item.key === view)?.icon()}
            </span>
            <div>
              <h1>{title}</h1>
              <p className="view-subtitle">{subtitle}</p>
            </div>
          </div>
          <div className="header-actions">
            <button type="button" className="search-round" aria-label="Search tasks" onClick={() => {
              const next = !searchOpen;
              setSearchOpen(next);
              if (next) window.setTimeout(() => searchInputRef.current?.focus(), 0);
            }}><Search /></button>
            <div className={"search-box" + (searchOpen ? " search-open" : "")}>
              <span className="search-icon" aria-hidden="true"><SearchIcon /></span>
              <input ref={searchInputRef} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks" aria-label="Search tasks" />
              {search ? (
                <button type="button" className="search-clear" aria-label="Clear search" onClick={() => { setSearch(""); setSearchOpen(false); }}>
                  <CloseIcon />
                </button>
              ) : (
                <button type="button" className="search-kbd" aria-label="Focus search" onClick={() => searchInputRef.current?.focus()}>/</button>
              )}
            </div>
            <button className="btn btn-primary new-task-button" onClick={openNewTask}><PlusIcon /> New task</button>
          </div>
        </header>

        <form className="quick-add desktop-quick-add" onSubmit={submitQuickTask}>
          <span className="quick-add-icon" aria-hidden="true"><PlusIcon /></span>
          <input ref={quickInputRef} value={quickTitle} onChange={(e) => setQuickTitle(e.target.value)} placeholder="Add a task… Press Enter to save" aria-label="New task title" maxLength={200} />
          <button type="submit" className="btn btn-ghost btn-sm">Add</button>
        </form>

        <div className="toolbar">
          <div className="filter-group" role="group" aria-label="Filter tasks">
            {(["all", "active", "completed"] as Filter[]).map((f) => (
              <button key={f} className="filter-btn" aria-pressed={filter === f} onClick={() => setFilter(f)}>{cap(f)}</button>
            ))}
          </div>
          <div className="toolbar-right">
            <label className="sort-label" htmlFor="sort">Sort</label>
            <select id="sort" className="select" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="manual">Manual</option>
              <option value="created">Created</option>
              <option value="due">Due date</option>
              <option value="priority">Priority</option>
              <option value="alpha">A–Z</option>
            </select>
            <button className="btn btn-ghost btn-sm" disabled={completedCount === 0} onClick={() => setClearCompletedOpen(true)}>Clear completed</button>
          </div>
        </div>

        <div className="task-content">
          {loading ? (
            <div className="empty-state"><h2>Loading tasks…</h2></div>
          ) : (
            <>
            {visibleTasks.length > 0 && <ul className="task-list">
              {visibleTasks.map((task, index) => (
                <li className={"task" + (task.completed ? " done" : "")} key={task.id} style={{ animationDelay: `${Math.min(index, 10) * 28}ms` }}>
                  <button className="task-checkbox" role="checkbox" aria-checked={task.completed} aria-label={(task.completed ? "Mark incomplete" : "Mark complete") + ": " + task.title} onClick={() => { void toggleComplete(task.id, !task.completed); }}>
                    <span className="checkbox-mark" aria-hidden="true">✓</span>
                  </button>
                  <div className="task-body cursor-pointer" onClick={() => openDetail(task)}>
                    <button className="task-title" title={task.title} onClick={() => openDetail(task)}>{task.title}</button>
                    <div className="task-meta">
                      {task.due_date && <span className={"meta-item meta-due " + dueClass(task.due_date.slice(0, 10))}><CalendarIcon /> {formatDue(task.due_date.slice(0, 10))}</span>}
                      <span className={"badge " + badgeClass[task.priority]}>{task.priority}</span>
                      {task.project && <span className="project-pill"><span className="dot" style={{ background: projectColor(task.project) }} />{task.project}</span>}
                      {reminders[task.id] && !task.completed && (
                        <span className="meta-item meta-reminder" title={`Reminder: ${formatReminder(reminders[task.id])}`}>
                          <Bell size={12} /> {formatReminder(reminders[task.id])}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="task-actions">
                    <button className="icon-btn" aria-label="Edit task" title="Edit task" onClick={() => openDetail(task, true)}><EditIcon /></button>
                    <button className="task-delete-btn" aria-label="Delete task" onClick={() => setTaskToDelete(task)}><TrashIcon /><span>Delete</span></button>
                  </div>
                </li>
              ))}
            </ul>}
            {visibleTasks.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon" aria-hidden="true"><CheckSquareIcon /></div>
                <h2>{search ? "No matches" : filter !== "all" ? "No tasks here" : "No tasks yet"}</h2>
                <p>{search ? `Nothing matches “${search}”.` : filter !== "all" ? `No ${filter} tasks in this view.` : "You’re all caught up here. Add your first task to get started."}</p>
                {!search ? (
                  <button className="btn btn-primary empty-cta" onClick={openNewTask}><PlusIcon /> New task</button>
                ) : (
                  <button className="btn btn-ghost empty-cta" onClick={() => { setSearch(""); setSearchOpen(false); }}>Clear search</button>
                )}
              </div>
            )}
            </>
          )}
        </div>

        <footer className="main-footer">
          <span>{summary}</span>
          <span className="footer-hint"><kbd>N</kbd> new · <kbd>/</kbd> search · <kbd>Esc</kbd> close</span>
        </footer>
      </main>

      {editing && (
        <>
          <div className="panel-backdrop" onClick={closeDetail} />
          <aside className="detail-panel" aria-label="Task details">
            <div className="panel-header">
              <div className="panel-heading">
                <span className="view-icon-badge small" aria-hidden="true"><CheckSquareIcon /></span>
                <h2>{isEditingDetail ? "Edit task" : "Task details"}</h2>
              </div>
              <button className="icon-btn" onClick={closeDetail} aria-label="Close panel"><CloseIcon /></button>
            </div>
            {isEditingDetail ? (
              <>
                <div className="panel-body">
                  <label className="field">
                    <span className="field-label">Title</span>
                    <input value={detail.title} onChange={(e) => setDetail({ ...detail, title: e.target.value })} maxLength={200} />
                  </label>
                  <label className="field">
                    <span className="field-label">Notes</span>
                    <textarea value={detail.description} onChange={(e) => setDetail({ ...detail, description: e.target.value })} rows={4} placeholder="Add details…" />
                  </label>
                  <div className="field">
                    <span className="field-label">Subtasks</span>
                    <SubtaskList
                      subtasks={tasks.find((task) => task.id === editing.id)?.subtasks || []}
                      onAdd={(title) => addSubtask(editing.id, title)}
                      onToggle={(id, completed) => toggleSubtask(id, editing.id, completed)}
                      onDelete={(id) => deleteSubtask(id, editing.id)}
                      onUpdate={(id, title) => updateSubtask(id, title)}
                    />
                  </div>
                  <div className="field-row">
                    <label className="field">
                      <span className="field-label">Due date</span>
                      <input type="date" value={detail.due_date} onChange={(e) => setDetail({ ...detail, due_date: e.target.value })} />
                    </label>
                    <label className="field">
                      <span className="field-label">Priority</span>
                      <select value={detail.priority} onChange={(e) => setDetail({ ...detail, priority: e.target.value as Priority })}>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </label>
                  </div>
                  <label className="field">
                    <span className="field-label">Project</span>
                    <select value={detail.project || ""} onChange={(e) => setDetail({ ...detail, project: e.target.value })}>
                      <option value="">Inbox</option>
                      {projects.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
                    </select>
                  </label>
                </div>
                <div className="panel-footer">
                  <button className="btn btn-danger-ghost" onClick={() => { setTaskToDelete(editing); closeDetail(); }}>Delete</button>
                  <div className="panel-footer-actions">
                    <button className="btn btn-ghost" onClick={() => setIsEditingDetail(false)}>Cancel</button>
                    <button className="btn btn-primary" onClick={() => { void saveDetail(); }}>Save changes</button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="panel-body">
                  <div className="detail-read-title-row">
                    <h3 className={"detail-read-title" + (editing.completed ? " completed" : "")}>{editing.title}</h3>
                    <span className={"badge " + badgeClass[editing.priority]}>{editing.priority}</span>
                  </div>
                  <div className="detail-read-meta">
                    <span className={"meta-item meta-due " + (editing.due_date ? dueClass(editing.due_date.slice(0, 10)) : "")}>
                      <CalendarIcon /> {editing.due_date ? formatDue(editing.due_date.slice(0, 10)) : "No due date"}
                    </span>
                    <span className="project-pill">
                      <span className="dot" style={{ background: editing.project ? projectColor(editing.project) : "var(--text-3)" }} />
                      {editing.project || "Inbox"}
                    </span>
                    <span className="meta-item">{editing.completed ? "Completed" : "Active"}</span>
                  </div>
                  <div className="field">
                    <span className="field-label">Notes</span>
                    {editing.description ? (
                      <p className="detail-read-notes">{editing.description}</p>
                    ) : (
                      <p className="detail-read-empty">No notes added.</p>
                    )}
                  </div>
                  <div className="field">
                    <span className="field-label">Reminder</span>
                    {reminders[editing.id] ? (
                      <div className="reminder-current">
                        <span className="reminder-current-text"><Bell size={14} /> {formatReminder(reminders[editing.id])}</span>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeReminder(editing.id)}><BellOff size={14} /> Remove</button>
                      </div>
                    ) : (
                      <p className="detail-read-empty">No reminder set.</p>
                    )}
                    <div className="reminder-editor">
                      <input
                        type="datetime-local"
                        value={reminderInput}
                        onChange={(e) => setReminderInput(e.target.value)}
                        aria-label="Reminder date and time"
                      />
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setReminderInput(toLocalInputValue(defaultReminderTime()))}
                      >
                        In 30 min
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={!reminderInput}
                        onClick={() => { void saveReminder(editing.id, reminderInput); }}
                      >
                        Set reminder
                      </button>
                    </div>
                    {notifPermission !== "granted" && notifPermission !== "unsupported" && (
                      <button type="button" className="reminder-permission-link" onClick={() => { void enableNotifications(); }}>
                        <Bell size={13} /> Enable browser notifications for alarms
                      </button>
                    )}
                    {notifPermission === "denied" && (
                      <p className="reminder-permission-note">Notifications are blocked in your browser settings — reminders will still show in-app.</p>
                    )}
                  </div>
                  <div className="field">
                    <span className="field-label">Subtasks</span>
                    <SubtaskList
                      subtasks={tasks.find((task) => task.id === editing.id)?.subtasks || []}
                      onAdd={(title) => addSubtask(editing.id, title)}
                      onToggle={(id, completed) => toggleSubtask(id, editing.id, completed)}
                      onDelete={(id) => deleteSubtask(id, editing.id)}
                      onUpdate={(id, title) => updateSubtask(id, title)}
                    />
                  </div>
                </div>
                <div className="panel-footer">
                  <button className="btn btn-danger-ghost" onClick={() => { setTaskToDelete(editing); closeDetail(); }}>Delete</button>
                  <button className="btn btn-primary" onClick={startEditingDetail}><EditIcon /> Edit task</button>
                </div>
              </>
            )}
          </aside>
        </>
      )}

      {newTaskOpen && (
        <>
          <div className="panel-backdrop" onClick={() => setNewTaskOpen(false)} />
          <section className="new-task-dialog" role="dialog" aria-modal="true" aria-labelledby="new-task-heading">
            <div className="panel-header">
              <div className="panel-heading">
                <span className="view-icon-badge small" aria-hidden="true"><PlusIcon /></span>
                <h2 id="new-task-heading">New task</h2>
              </div>
              <button className="icon-btn" onClick={() => setNewTaskOpen(false)} aria-label="Close"><CloseIcon /></button>
            </div>
            <form onSubmit={saveNewTask}>
              <div className="panel-body">
                <label className="field"><span className="field-label">Title</span><input autoFocus value={detail.title} onChange={(e) => setDetail({ ...detail, title: e.target.value })} maxLength={200} required placeholder="What needs to get done?" /></label>
                <label className="field"><span className="field-label">Notes</span><textarea value={detail.description} onChange={(e) => setDetail({ ...detail, description: e.target.value })} rows={4} placeholder="Add details…" /></label>
                <label className="field"><span className="field-label">Project (optional)</span><select value={detail.project || ""} onChange={(e) => setDetail({ ...detail, project: e.target.value })}><option value="">Inbox</option>{projects.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}<option value="__create_project__">＋ Create a new project</option></select>{detail.project === "__create_project__" && <input className="project-name-input" value={newTaskProjectName} onChange={(e) => setNewTaskProjectName(e.target.value)} placeholder="New project name" maxLength={80} required />}</label>
                <div className="field">
                  <span className="field-label">Subtasks</span>
                  <div className="subtask-draft-list">
                    {subtaskDrafts.map((title, index) => (
                      <div className="subtask-draft" key={index}>
                        <input value={title} onChange={(e) => setSubtaskDrafts((items) => items.map((item, i) => i === index ? e.target.value : item))} placeholder={`Subtask ${index + 1}`} maxLength={200} />
                        <button type="button" className="icon-btn" aria-label={`Remove subtask ${index + 1}`} onClick={() => setSubtaskDrafts((items) => items.filter((_, i) => i !== index))}><CloseIcon /></button>
                      </div>
                    ))}
                    <button type="button" className="add-subtask-button" onClick={() => setSubtaskDrafts((items) => [...items, ""])}><PlusIcon /> Add subtask</button>
                  </div>
                </div>
                <div className="field-row">
                  <label className="field"><span className="field-label">Due date</span><input type="date" value={detail.due_date} onChange={(e) => setDetail({ ...detail, due_date: e.target.value })} /></label>
                  <label className="field"><span className="field-label">Priority</span><select value={detail.priority} onChange={(e) => setDetail({ ...detail, priority: e.target.value as Priority })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
                </div>
              </div>
              <div className="panel-footer"><button type="button" className="btn btn-ghost" onClick={() => setNewTaskOpen(false)}>Cancel</button><button type="submit" className="btn btn-primary"><PlusIcon /> Add task</button></div>
            </form>
          </section>
        </>
      )}

      {taskToDelete && (
        <>
          <div className="panel-backdrop" onClick={() => setTaskToDelete(null)} />
          <section className="confirm-dialog delete-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-heading" aria-describedby="delete-description">
            <div className="delete-dialog-icon"><CloseIcon /></div>
            <h2 id="delete-heading">Delete this task?</h2>
            <p id="delete-description"><strong>{taskToDelete.title}</strong> will be permanently removed along with its subtasks.</p>
            <div className="confirm-actions">
              <button className="btn btn-ghost" onClick={() => setTaskToDelete(null)}>Cancel</button>
              <button className="btn btn-delete" onClick={() => { void confirmTaskDelete(); }}>Delete task</button>
            </div>
          </section>
        </>
      )}

      {clearCompletedOpen && (
        <>
          <div className="panel-backdrop" onClick={() => setClearCompletedOpen(false)} />
          <section className="confirm-dialog delete-dialog" role="alertdialog" aria-modal="true" aria-labelledby="clear-completed-heading">
            <div className="delete-dialog-icon"><CloseIcon /></div>
            <h2 id="clear-completed-heading">Clear completed tasks?</h2>
            <p>This will permanently delete {completedCount} completed task{completedCount === 1 ? "" : "s"}.</p>
            <div className="confirm-actions">
              <button className="btn btn-ghost" onClick={() => setClearCompletedOpen(false)}>Cancel</button>
              <button className="btn btn-delete" onClick={() => { setClearCompletedOpen(false); void clearCompleted(); }}>Delete tasks</button>
            </div>
          </section>
        </>
      )}

      <button type="button" className="new-task-fab" aria-label="New task" title="New task" onClick={openNewTask}>
        <PlusIcon />
      </button>
    </>
  );
}
