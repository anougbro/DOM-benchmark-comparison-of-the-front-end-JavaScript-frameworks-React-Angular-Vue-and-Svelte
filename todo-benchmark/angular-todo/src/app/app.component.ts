import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Priority, Task, afterPaint, generateTasks } from "./task.model";

interface BenchResult {
  label: string;
  count: number;
  ms: string;
}

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./app.component.html"
})
export class AppComponent {
  private nextId = 1;

  tasks: Task[] = [];
  name = "";
  priority: Priority = "medium";
  results: BenchResult[] = [];

  // Angular's zone.js patches async browser APIs (including requestAnimationFrame)
  // and reruns change detection whenever they fire, so by the time our rAF
  // callback executes, any pending template updates have already been applied
  // and painted.
  private measured(label: string, count: number, updateFn: () => void): void {
    const start = performance.now();
    updateFn();
    afterPaint(() => {
      const dt = performance.now() - start;
      this.results = [{ label, count, ms: dt.toFixed(2) }, ...this.results].slice(0, 12);
      console.log(`[Angular] ${label} (${count} items): ${dt.toFixed(2)}ms`);
    });
  }

  addTask(): void {
    const trimmed = this.name.trim();
    if (!trimmed) return;
    this.tasks = [...this.tasks, { id: this.nextId++, name: trimmed, priority: this.priority }];
    this.name = "";
  }

  removeTask(id: number): void {
    this.tasks = this.tasks.filter((t) => t.id !== id);
  }

  seed(n: number): void {
    this.measured(`Render ${n}`, n, () => {
      const fresh = generateTasks(n, this.nextId);
      this.nextId += n;
      this.tasks = fresh;
    });
  }

  bulkUpdate(n: number): void {
    this.measured(`Update ${n}`, n, () => {
      this.tasks = this.tasks.map((t, i) =>
        i < n ? { ...t, name: t.name + " (edited)", priority: "high" as Priority } : t
      );
    });
  }

  bulkDelete(n: number): void {
    this.measured(`Delete ${n}`, n, () => {
      this.tasks = this.tasks.slice(n);
    });
  }

  clearAll(): void {
    this.measured("Clear all", this.tasks.length, () => {
      this.tasks = [];
    });
  }

  trackByTaskId(_index: number, task: Task): number {
    return task.id;
  }
}
