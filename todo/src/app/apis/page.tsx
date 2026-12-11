import ProtectedRoute from "@/components/auth/ProtectedRoute";
import WorkspaceShell from "@/components/layout/WorkspaceShell";
import TaskList from "@/components/todo/TaskList";

export default function ApisPage() {
  return (
    <ProtectedRoute>
      <WorkspaceShell
        defaultTab="apis"
        taskContent={<TaskList initialView="inbox" initialProject={null} />}
      />
    </ProtectedRoute>
  );
}
