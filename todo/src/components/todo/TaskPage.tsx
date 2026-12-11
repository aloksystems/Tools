import ProtectedRoute from "@/components/auth/ProtectedRoute";
import TaskList from "@/components/todo/TaskList";
import WorkspaceShell from "@/components/layout/WorkspaceShell";
import type { TaskView } from "@/components/todo/TaskList";

export default function TaskPage({ view, projectName }: { view: TaskView; projectName?: string }) {
  return (
    <ProtectedRoute>
      <WorkspaceShell
        taskContent={<TaskList initialView={view} initialProject={projectName ?? null} />}
      />
    </ProtectedRoute>
  );
}
