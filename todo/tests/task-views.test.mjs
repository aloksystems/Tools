import test from "node:test";
import assert from "node:assert/strict";
import { getCompletedTasks, selectTasks } from "../src/utils/task-views.mjs";

const tasks = [
  { id: "1", title: "Write report", description: "Quarterly work", completed: false, priority: "high", due_date: "2026-10-27T10:00:00Z", project: "Work", created_at: "2026-10-20T10:00:00Z" },
  { id: "2", title: "Buy milk", description: "", completed: false, priority: "low", due_date: "2026-10-30T10:00:00Z", project: null, created_at: "2026-10-21T10:00:00Z" },
  { id: "3", title: "Archive notes", description: "", completed: true, priority: "medium", due_date: null, project: "Work", created_at: "2026-10-22T10:00:00Z" },
  { id: "4", title: "No date", description: "", completed: false, priority: "medium", due_date: null, project: null, created_at: "2026-10-23T10:00:00Z" },
];

const options = (view, overrides = {}) => ({
  view,
  filter: "all",
  search: "",
  sort: "created",
  activeProject: null,
  today: "2026-10-27",
  ...overrides,
});

test("Inbox contains active tasks, including tasks without a due date", () => {
  assert.deepEqual(selectTasks(tasks, options("inbox")).map((task) => task.id), ["4", "2", "1"]);
});

test("Today includes tasks due today and overdue, but not completed tasks", () => {
  assert.deepEqual(selectTasks(tasks, options("today")).map((task) => task.id), ["1"]);
});

test("Upcoming only includes future active tasks", () => {
  assert.deepEqual(selectTasks(tasks, options("upcoming")).map((task) => task.id), ["2"]);
});

test("Completed view contains completed tasks", () => {
  assert.deepEqual(selectTasks(tasks, options("completed")).map((task) => task.id), ["3"]);
});

test("Completed cleanup selects every completed task regardless of the active view", () => {
  assert.deepEqual(getCompletedTasks(tasks).map((task) => task.id), ["3"]);
  assert.deepEqual(selectTasks(tasks, options("inbox")).map((task) => task.id), ["4", "2", "1"]);
});

test("Project and text filters compose", () => {
  assert.deepEqual(
    selectTasks(tasks, options("inbox", { activeProject: "Work", search: "quarterly" })).map((task) => task.id),
    ["1"]
  );
});

test("Sort modes are applied without mutating the task collection", () => {
  const originalOrder = tasks.map((task) => task.id);
  assert.deepEqual(selectTasks(tasks, options("inbox", { sort: "alpha" })).map((task) => task.title), ["Buy milk", "No date", "Write report"]);
  assert.deepEqual(selectTasks(tasks, options("inbox", { sort: "priority" })).map((task) => task.id), ["1", "4", "2"]);
  assert.deepEqual(tasks.map((task) => task.id), originalOrder);
});

test("The newest task stays on top when another sort mode is selected", () => {
  assert.deepEqual(
    selectTasks(tasks, options("inbox", { sort: "alpha", newestTaskId: "1" })).map((task) => task.id),
    ["1", "2", "4"]
  );
});

test("Active and completed filters can narrow their view", () => {
  assert.deepEqual(selectTasks(tasks, options("completed", { filter: "active" })), []);
  assert.deepEqual(selectTasks(tasks, options("inbox", { filter: "completed" })), []);
});
