const PRIORITIES = ["low", "medium", "high"];

export function generateTasks(n, startId = 1) {
  const tasks = [];
  for (let i = 0; i < n; i++) {
    tasks.push({
      id: startId + i,
      name: `Task #${startId + i}`,
      priority: PRIORITIES[i % 3]
    });
  }
  return tasks;
}

export function afterPaint(callback) {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      callback();
    });
  });
}
