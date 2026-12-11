export type Priority = "low" | "medium" | "high";

export interface Subtask {
  id: string;
  task_id: string;
  title: string;
  completed: boolean;
  created_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: Priority;
  due_date: string | null;
  project?: string | null;
  created_at: string;
  updated_at: string;
  subtasks?: Subtask[];
}

export type FilterStatus = "all" | "active" | "completed";

export type SortField = "created_at" | "due_date" | "priority";

export type SortOrder = "asc" | "desc";

export interface TaskFormData {
  title: string;
  description: string;
  priority: Priority;
  due_date: string;
  project?: string;
}
