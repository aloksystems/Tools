const priorityWeight = { high: 3, medium: 2, low: 1 };

export function getCompletedTasks(tasks) {
  return tasks.filter((task) => task.completed);
}

export function selectTasks(tasks, { view, filter, search, sort, activeProject, today, newestTaskId }) {
  let result = tasks.filter((task) => {
    if (activeProject && task.project !== activeProject) return false;
    const dueDate = task.due_date?.slice(0, 10) ?? "";

    // The view defines the base pool.
    if (view === "inbox") return !task.completed;
    if (view === "today") return !task.completed && !!dueDate && dueDate <= today;
    if (view === "upcoming") return !task.completed && !!dueDate && dueDate > today;
    return task.completed; // view === "completed"
  });

  // The Active/Completed pill narrows (never widens) the view's pool.
  if (filter === "active") result = result.filter((task) => !task.completed);
  else if (filter === "completed") result = result.filter((task) => task.completed);

  const query = search.trim().toLowerCase();
  if (query) {
    result = result.filter(
      (task) =>
        task.title.toLowerCase().includes(query) ||
        (task.description ?? "").toLowerCase().includes(query)
    );
  }

  const sorted = result.slice().sort((a, b) => {
    if (sort === "alpha") return a.title.localeCompare(b.title);
    if (sort === "priority") return priorityWeight[b.priority] - priorityWeight[a.priority];
    if (sort === "due") return (a.due_date || "9999").localeCompare(b.due_date || "9999");
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
  const newestIndex = sorted.findIndex((task) => task.id === newestTaskId);
  if (newestIndex <= 0) return sorted;
  return [sorted[newestIndex], ...sorted.slice(0, newestIndex), ...sorted.slice(newestIndex + 1)];
}
