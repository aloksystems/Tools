import ProtectedRoute from "@/components/auth/ProtectedRoute";
import WorkspaceShell from "@/components/layout/WorkspaceShell";
import TaskList from "@/components/todo/TaskList";

export default function EnvPage() {
  return (
    <ProtectedRoute>
      <WorkspaceShell
        defaultTab="env"
        taskContent={<TaskList initialView="inbox" initialProject={null} />}
      />
    </ProtectedRoute>
  );
}
