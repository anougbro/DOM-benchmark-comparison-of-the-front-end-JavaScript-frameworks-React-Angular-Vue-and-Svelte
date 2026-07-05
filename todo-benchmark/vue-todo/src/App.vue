<script setup>
import { ref, nextTick } from "vue";
import { generateTasks, afterPaint } from "./benchmark.js";

let nextId = 1;

const tasks = ref([]);
const name = ref("");
const priority = ref("medium");
const results = ref([]);

async function measured(label, count, updateFn) {
  const start = performance.now();
  updateFn();
  // Vue batches reactive updates; nextTick resolves once the DOM has been
  // patched, then we wait one more frame to be sure the paint landed.
  await nextTick();
  afterPaint(() => {
    const dt = performance.now() - start;
    results.value = [{ label, count, ms: dt.toFixed(2) }, ...results.value].slice(0, 12);
    console.log(`[Vue] ${label} (${count} items): ${dt.toFixed(2)}ms`);
  });
}

function addTask() {
  if (!name.value.trim()) return;
  tasks.value.push({ id: nextId++, name: name.value.trim(), priority: priority.value });
  name.value = "";
}

function removeTask(id) {
  tasks.value = tasks.value.filter((t) => t.id !== id);
}

function seed(n) {
  measured(`Render ${n}`, n, () => {
    const fresh = generateTasks(n, nextId);
    nextId += n;
    tasks.value = fresh;
  });
}

function bulkUpdate(n) {
  measured(`Update ${n}`, n, () => {
    for (let i = 0; i < Math.min(n, tasks.value.length); i++) {
      tasks.value[i].name = tasks.value[i].name + " (edited)";
      tasks.value[i].priority = "high";
    }
  });
}

function bulkDelete(n) {
  measured(`Delete ${n}`, n, () => {
    tasks.value = tasks.value.slice(n);
  });
}

function clearAll() {
  measured("Clear all", tasks.value.length, () => {
    tasks.value = [];
  });
}
</script>

<template>
  <div class="app">
    <header class="app-header">
      <h1>Vue <span>To-Do Benchmark</span></h1>
      <span class="tag">Vue 3 (Composition API)</span>
    </header>

    <section class="panel">
      <h2>Add a task</h2>
      <div class="form-row">
        <input type="text" placeholder="Task name" v-model="name" @keydown.enter="addTask" />
        <select v-model="priority">
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <button class="primary" @click="addTask">Add task</button>
      </div>
    </section>

    <section class="panel">
      <h2>Benchmark controls</h2>
      <div class="bench-grid">
        <button @click="seed(100)">Render 100</button>
        <button @click="seed(500)">Render 500</button>
        <button @click="seed(1000)">Render 1000</button>
        <button @click="bulkUpdate(50)">Update first 50</button>
        <button class="danger" @click="bulkDelete(50)">Delete first 50</button>
        <button class="danger" @click="clearAll">Clear all</button>
      </div>
    </section>

    <section class="panel">
      <h2>Tasks <span class="count-pill">({{ tasks.length }})</span></h2>
      <p class="empty-note" v-if="tasks.length === 0">
        No tasks yet — add one above or seed the benchmark.
      </p>
      <ul class="task-list" v-else>
        <li class="task-row" v-for="task in tasks" :key="task.id">
          <input type="text" v-model="task.name" />
          <select class="priority" :class="task.priority" v-model="task.priority">
            <option value="low">low</option>
            <option value="medium">medium</option>
            <option value="high">high</option>
          </select>
          <button class="danger" @click="removeTask(task.id)">Delete</button>
        </li>
      </ul>
    </section>

    <section class="panel">
      <h2>Measured results (most recent first)</h2>
      <p class="empty-note" v-if="results.length === 0">
        Run a benchmark control above to populate this table.
      </p>
      <table class="results" v-else>
        <thead>
          <tr><th>Operation</th><th>Items</th><th>Time to paint</th></tr>
        </thead>
        <tbody>
          <tr v-for="(r, i) in results" :key="i">
            <td>{{ r.label }}</td><td>{{ r.count }}</td><td>{{ r.ms }} ms</td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>
