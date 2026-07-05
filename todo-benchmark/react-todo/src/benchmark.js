// Generates n sample tasks and reports paint-complete timings.
// The "double requestAnimationFrame" trick waits for the browser to have
// actually committed and painted a frame after a state update, rather than
// just measuring how long the JS work took.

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
