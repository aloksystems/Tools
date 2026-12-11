"use client";

import { useTasksContext } from "@/context/TasksContext";

/**
 * Access the shared tasks store. Must be used within TasksProvider
 * (mounted in WorkspaceShell). All consumers share one data fetch and one
 * realtime subscription.
 */
export function useTasks() {
  return useTasksContext();
}
