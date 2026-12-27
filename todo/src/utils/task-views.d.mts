import type { Task } from "@/types/task";

type TaskView = "inbox" | "today" | "upcoming" | "completed";
type TaskFilter = "all" | "active" | "completed";
type TaskSort = "manual" | "created" | "due" | "priority" | "alpha";

export function getCompletedTasks(tasks: Task[]): Task[];

export function selectTasks(
  tasks: Task[],
  options: {
    view: TaskView;
    filter: TaskFilter;
    search: string;
    sort: TaskSort;
    activeProject: string | null;
    today: string;
    newestTaskId?: string | null;
  }
): Task[];
