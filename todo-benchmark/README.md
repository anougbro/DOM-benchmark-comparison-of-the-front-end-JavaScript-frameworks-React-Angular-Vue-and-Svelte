# Front-End Framework DOM Benchmark: React vs Angular vs Vue vs Svelte

A single to-do list app — add, view, edit, and delete tasks with a name and a
priority (low / medium / high) — implemented four times, once per framework,
so the DOM-handling strategies can be compared directly on identical
functionality and identical instrumentation.

```
todo-benchmark/
├── react-todo/      React 18 + Vite
├── vue-todo/        Vue 3 (Composition API) + Vite
├── svelte-todo/     Svelte 4 + Vite
├── angular-todo/    Angular 17 (standalone components) + Angular CLI
├── docs/
│   └── base.css     shared visual styling, copied into each app
├── BENCHMARK_RESULTS.md
└── REFLECTION.md
```

## Why these four implementations are comparable

Every app:
- Uses the same data shape: `{ id, name, priority }`.
- Exposes the same four benchmark controls: **Render 100 / 500 / 1000**,
  **Update first 50**, **Delete first 50**, **Clear all**.
- Times each operation the same way: record `performance.now()` immediately
  before the state change, then close out the measurement only after the
  framework confirms the DOM has actually been patched **and** a full paint
  cycle has elapsed (double `requestAnimationFrame`, or the framework's own
  "flushed" signal — `nextTick()` in Vue, `tick()` in Svelte — followed by a
  paint check). This avoids the common mistake of only timing the
  synchronous JS work and missing the actual browser reflow/repaint cost.
- Logs every measurement to the console (`console.table`-friendly) and to an
  on-screen results panel, so numbers can be read directly or pulled into
  DevTools' Performance tab for a deeper trace.

Framework-specific DOM strategy used by each app:

| Framework | Update mechanism used here |
|---|---|
| React | `useState` + component re-render; virtual DOM diff/reconciliation |
| Angular | Standalone component, `ngFor`/`ngIf`, `[(ngModel)]` two-way binding; zone.js-triggered change detection |
| Vue | Composition API `ref()`; Vue's reactive dependency tracking + patch |
| Svelte | Compiler-generated direct DOM updates; no virtual DOM, no diffing at runtime |

## Running each app

Each folder is an independent, self-contained project. Node.js 18+ is
recommended.

### React
```bash
cd react-todo
npm install
npm run dev      # opens on http://localhost:5173
```

### Vue
```bash
cd vue-todo
npm install
npm run dev      # opens on http://localhost:5174
```

### Svelte
```bash
cd svelte-todo
npm install
npm run dev      # opens on http://localhost:5175
```

### Angular
```bash
cd angular-todo
npm install
npm start         # ng serve, opens on http://localhost:4200
```

## How to reproduce the benchmark

1. Start the app and open Chrome DevTools → Performance tab.
2. Click **Record**, then click **Render 1000** (or 100 / 500). Stop
   recording after the results table updates.
3. Read the on-screen "Time to paint" value and cross-check it against the
   DevTools trace (look at the gap between the click event and the next
   "Paint" entry).
4. Repeat for **Update first 50** and **Delete first 50**, ideally after
   first seeding 500–1000 tasks so the update/delete cost is measured against
   a realistic list size rather than an empty one.
5. For memory, use DevTools → Memory tab → "Take heap snapshot" before and
   after seeding 1000 tasks, and compare retained size.
6. Record results in `BENCHMARK_RESULTS.md`. Run each measurement 3–5 times
   and record the median — the first run after a page load is often slower
   due to JIT warm-up, so discard it or run a throwaway warm-up pass first.

## Notes on fairness

- All four apps share the same CSS, the same task-generation logic (deterministic
  names/priorities), and the same list sizes, so differences in the numbers
  reflect the framework's DOM update strategy rather than differences in the
  UI itself.
- Browser, machine, and browser-tab load all affect absolute numbers — what's
  meaningful is the *relative* comparison between frameworks on the same
  machine in the same session, not the absolute millisecond values.
