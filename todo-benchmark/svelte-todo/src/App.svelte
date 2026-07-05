<script>
  import { tick } from "svelte";
  import { generateTasks, afterPaint } from "./benchmark.js";

  let nextId = 1;
  let tasks = [];
  let name = "";
  let priority = "medium";
  let results = [];

  // Svelte's compiler generates surgical DOM updates directly, no virtual
  // DOM diff. `tick()` resolves once the component has flushed its pending
  // state changes to the DOM; we then wait a frame to confirm the paint.
  async function measured(label, count, updateFn) {
    const start = performance.now();
    updateFn();
    await tick();
    afterPaint(() => {
      const dt = performance.now() - start;
      results = [{ label, count, ms: dt.toFixed(2) }, ...results].slice(0, 12);
      console.log(`[Svelte] ${label} (${count} items): ${dt.toFixed(2)}ms`);
    });
  }

  function addTask() {
    if (!name.trim()) return;
    tasks = [...tasks, { id: nextId++, name: name.trim(), priority }];
    name = "";
  }

  function removeTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
  }

  function seed(n) {
    measured(`Render ${n}`, n, () => {
      const fresh = generateTasks(n, nextId);
      nextId += n;
      tasks = fresh;
    });
  }

  function bulkUpdate(n) {
    measured(`Update ${n}`, n, () => {
      tasks = tasks.map((t, i) =>
        i < n ? { ...t, name: t.name + " (edited)", priority: "high" } : t
      );
    });
  }

  function bulkDelete(n) {
    measured(`Delete ${n}`, n, () => {
      tasks = tasks.slice(n);
    });
  }

  function clearAll() {
    measured("Clear all", tasks.length, () => {
      tasks = [];
    });
  }
</script>

<div class="app">
  <header class="app-header">
    <h1>Svelte <span>To-Do Benchmark</span></h1>
    <span class="tag">Svelte 4</span>
  </header>

  <section class="panel">
    <h2>Add a task</h2>
    <div class="form-row">
      <input
        type="text"
        placeholder="Task name"
        bind:value={name}
        on:keydown={(e) => e.key === "Enter" && addTask()}
      />
      <select bind:value={priority}>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
      <button class="primary" on:click={addTask}>Add task</button>
    </div>
  </section>

  <section class="panel">
    <h2>Benchmark controls</h2>
    <div class="bench-grid">
      <button on:click={() => seed(100)}>Render 100</button>
      <button on:click={() => seed(500)}>Render 500</button>
      <button on:click={() => seed(1000)}>Render 1000</button>
      <button on:click={() => bulkUpdate(50)}>Update first 50</button>
      <button class="danger" on:click={() => bulkDelete(50)}>Delete first 50</button>
      <button class="danger" on:click={clearAll}>Clear all</button>
    </div>
  </section>

  <section class="panel">
    <h2>Tasks <span class="count-pill">({tasks.length})</span></h2>
    {#if tasks.length === 0}
      <p class="empty-note">No tasks yet — add one above or seed the benchmark.</p>
    {:else}
      <ul class="task-list">
        {#each tasks as task (task.id)}
          <li class="task-row">
            <input type="text" bind:value={task.name} />
            <select class="priority {task.priority}" bind:value={task.priority}>
              <option value="low">low</option>
              <option value="medium">medium</option>
              <option value="high">high</option>
            </select>
            <button class="danger" on:click={() => removeTask(task.id)}>Delete</button>
          </li>
        {/each}
      </ul>
    {/if}
  </section>

  <section class="panel">
    <h2>Measured results (most recent first)</h2>
    {#if results.length === 0}
      <p class="empty-note">Run a benchmark control above to populate this table.</p>
    {:else}
      <table class="results">
        <thead>
          <tr><th>Operation</th><th>Items</th><th>Time to paint</th></tr>
        </thead>
        <tbody>
          {#each results as r, i (i)}
            <tr><td>{r.label}</td><td>{r.count}</td><td>{r.ms} ms</td></tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </section>
</div>
