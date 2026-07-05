export type Priority = "low" | "medium" | "high";

export interface Task {
  id: number;
  name: string;
  priority: Priority;
}

const PRIORITIES: Priority[] = ["low", "medium", "high"];

export function generateTasks(n: number, startId: number): Task[] {
  const tasks: Task[] = [];
  for (let i = 0; i < n; i++) {
    tasks.push({
      id: startId + i,
      name: `Task #${startId + i}`,
      priority: PRIORITIES[i % 3]
    });
  }
  return tasks;
}

export function afterPaint(callback: () => void): void {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      callback();
    });
  });
}
