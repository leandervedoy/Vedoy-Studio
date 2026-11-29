const WEIGHT = { low: 10, normal: 30, high: 55, critical: 80 };
export function taskScore(task, now = new Date()) {
  let score = WEIGHT[task.priority] ?? WEIGHT.normal;
  if (task.dueDate) {
    const end = Date.parse(task.dueDate + "T23:59:59Z");
    if (Number.isFinite(end)) {
      const days = (end - now.getTime()) / 86400000;
      if (days < 0) score += 60;
      else if (days <= 1) score += 35;
      else if (days <= 3) score += 20;
      else if (days <= 7) score += 10;
    }
  }
  if (task.status === "in_progress") score += 5;
  return score;
}
export function rankTasks(tasks, now = new Date()) {
  return tasks.filter(t => t.status !== "done" && t.status !== "blocked" && t.status !== "cancelled")
    .sort((a,b) => taskScore(b, now) - taskScore(a, now)
      || String(a.dueDate ?? "9999").localeCompare(String(b.dueDate ?? "9999"))
      || String(a.id).localeCompare(String(b.id)));
}
