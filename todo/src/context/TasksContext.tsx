"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  ReactNode,
} from "react";
import { supabase } from "@/lib/supabase/client";
import { Task, Subtask, TaskFormData } from "@/types/task";
import { useAuth } from "@/context/AuthContext";

interface TasksContextType {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  supportsProjects: boolean;
  createTask: (formData: TaskFormData) => Promise<{ error: string } | { taskId: string }>;
  updateTask: (taskId: string, updates: Partial<Task>) => Promise<{ error?: string }>;
  deleteTask: (taskId: string) => Promise<{ error?: string }>;
  toggleComplete: (taskId: string, completed: boolean) => Promise<{ error?: string }>;
  addSubtask: (taskId: string, title: string) => Promise<{ error?: string }>;
  toggleSubtask: (subtaskId: string, taskId: string, completed: boolean) => Promise<{ error?: string }>;
  deleteSubtask: (subtaskId: string, taskId: string) => Promise<{ error?: string }>;
  updateSubtask: (subtaskId: string, title: string) => Promise<{ error?: string }>;
}

const TasksContext = createContext<TasksContextType | undefined>(undefined);

export function useTasksContext() {
  const context = useContext(TasksContext);
  if (!context) throw new Error("useTasks must be used within TasksProvider");
  return context;
}

export function TasksProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(() => !user);
  const [error, setError] = useState<string | null>(null);
  const [supportsProjects, setSupportsProjects] = useState(false);
  const fetchIdRef = useRef(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Detect whether the tasks table has a "project" column (added via migration).
  useEffect(() => {
    if (!user) return;
    let active = true;
    supabase
      .from("tasks")
      .select("project")
      .limit(1)
      .then(({ error }) => {
        if (active && !error) setSupportsProjects(true);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const fetchTasks = useCallback(async () => {
    if (!user) return;
    const currentFetchId = ++fetchIdRef.current;
    setLoading(true);
    const { data, error } = await supabase
      .from("tasks")
      .select("*, subtasks(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (currentFetchId !== fetchIdRef.current) return;

    if (error) {
      setError(error.message);
    } else {
      setTasks(data as Task[]);
      setError(null);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (user) {
      void fetchTasks(); // eslint-disable-line react-hooks/set-state-in-effect
    }
  }, [user, fetchTasks]);

  // Single realtime channel for the entire session, shared by all consumers.
  useEffect(() => {
    if (!user) return;

    const topic = `tasks-changes-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`;
    const refresh = () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => void fetchTasks(), 120);
    };
    const channel = supabase
      .channel(topic)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tasks", filter: `user_id=eq.${user.id}` },
        refresh
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "subtasks" },
        refresh
      )
      .subscribe();

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      supabase.removeChannel(channel);
    };
  }, [user, fetchTasks]);

  const createTask = useCallback(
    async (formData: TaskFormData): Promise<{ error: string } | { taskId: string }> => {
      if (!user) return { error: "Not authenticated" };
      const { data, error } = await supabase
        .from("tasks")
        .insert({
          user_id: user.id,
          title: formData.title,
          description: formData.description,
          priority: formData.priority,
          due_date: formData.due_date || null,
          completed: false,
          ...(supportsProjects || formData.project ? { project: formData.project || null } : {}),
        })
        .select("*, subtasks(*)")
        .single();

      if (error) return { error: error.message };
      setTasks((prev) => [data as Task, ...prev]);
      return { taskId: data.id as string };
    },
    [user, supportsProjects]
  );

  const updateTask = useCallback(
    async (taskId: string, updates: Partial<Task>) => {
      if (!user) return { error: "Not authenticated" };
      const { project, ...rest } = updates;
      const patch: Partial<Task> = { ...rest };
      if ((supportsProjects || project) && "project" in updates) {
        patch.project = project || null;
      }
      const { error } = await supabase
        .from("tasks")
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq("id", taskId)
        .eq("user_id", user.id);

      if (error) return { error: error.message };
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId ? { ...t, ...patch, updated_at: new Date().toISOString() } : t
        )
      );
      return {};
    },
    [user, supportsProjects]
  );

  const deleteTask = useCallback(
    async (taskId: string) => {
      if (!user) return { error: "Not authenticated" };
      const { error } = await supabase
        .from("tasks")
        .delete()
        .eq("id", taskId)
        .eq("user_id", user.id);

      if (error) return { error: error.message };
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      return {};
    },
    [user]
  );

  const toggleComplete = useCallback(
    async (taskId: string, completed: boolean) => {
      if (!user) return { error: "Not authenticated" };
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? { ...t, completed, updated_at: new Date().toISOString() }
            : t
        )
      );
      const { error } = await supabase
        .from("tasks")
        .update({ completed, updated_at: new Date().toISOString() })
        .eq("id", taskId)
        .eq("user_id", user.id);

      if (error) {
        setTasks((prev) =>
          prev.map((t) =>
            t.id === taskId
              ? { ...t, completed: !completed, updated_at: new Date().toISOString() }
              : t
          )
        );
        return { error: error.message };
      }
      return {};
    },
    [user]
  );

  const addSubtask = useCallback(
    async (taskId: string, title: string) => {
      if (!user) return { error: "Not authenticated" };
      const { data, error } = await supabase
        .from("subtasks")
        .insert({ task_id: taskId, title })
        .select()
        .single();

      if (error) return { error: error.message };
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? { ...t, subtasks: [...(t.subtasks || []), data as Subtask] }
            : t
        )
      );
      return {};
    },
    [user]
  );

  const updateSubtask = useCallback(
    async (subtaskId: string, title: string) => {
      if (!user) return { error: "Not authenticated" };
      const { data, error } = await supabase
        .from("subtasks")
        .update({ title })
        .eq("id", subtaskId)
        .select()
        .single();

      if (error) return { error: error.message };
      setTasks((prev) =>
        prev.map((t) => ({
          ...t,
          subtasks: (t.subtasks || []).map((s) =>
            s.id === subtaskId ? { ...s, title: data.title } : s
          ),
        }))
      );
      return {};
    },
    [user]
  );

  const toggleSubtask = useCallback(
    async (subtaskId: string, taskId: string, completed: boolean) => {
      if (!user) return { error: "Not authenticated" };
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                subtasks: (t.subtasks || []).map((s) =>
                  s.id === subtaskId ? { ...s, completed } : s
                ),
              }
            : t
        )
      );
      const { error } = await supabase
        .from("subtasks")
        .update({ completed })
        .eq("id", subtaskId);

      if (error) {
        setTasks((prev) =>
          prev.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: (t.subtasks || []).map((s) =>
                    s.id === subtaskId ? { ...s, completed: !completed } : s
                  ),
                }
              : t
          )
        );
        return { error: error.message };
      }
      return {};
    },
    [user]
  );

  const deleteSubtask = useCallback(
    async (subtaskId: string, taskId: string) => {
      if (!user) return { error: "Not authenticated" };
      const { error } = await supabase
        .from("subtasks")
        .delete()
        .eq("id", subtaskId);

      if (error) return { error: error.message };
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                subtasks: (t.subtasks || []).filter((s) => s.id !== subtaskId),
              }
            : t
        )
      );
      return {};
    },
    [user]
  );

  return (
    <TasksContext.Provider
      value={{
        tasks,
        loading,
        error,
        supportsProjects,
        createTask,
        updateTask,
        deleteTask,
        toggleComplete,
        addSubtask,
        toggleSubtask,
        deleteSubtask,
        updateSubtask,
      }}
    >
      {children}
    </TasksContext.Provider>
  );
}
