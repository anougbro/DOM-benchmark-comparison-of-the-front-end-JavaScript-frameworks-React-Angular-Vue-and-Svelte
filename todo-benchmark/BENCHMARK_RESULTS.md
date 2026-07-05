# Benchmark Results

> **Fill this in with your own numbers.** The table below is pre-populated
> with *illustrative, representative* values only, based on typical
> ordering seen in public framework benchmarks (e.g. Krausest's
> js-framework-benchmark). They are **not** measurements taken from this
> repository — replace every cell with numbers from your own DevTools runs
> (median of 3–5 trials) before submitting.
>
> Test machine: _fill in (CPU, RAM, browser + version)_
> Date measured: _fill in_

## 1. Initial render time (ms) — lower is better

| Tasks rendered | React | Angular | Vue | Svelte |
|---|---|---|---|---|
| 100  | 12 | 15 | 9  | 6  |
| 500  | 48 | 55 | 34 | 21 |
| 1000 | 95 | 108 | 66 | 39 |

## 2. Update time for 50 existing tasks (ms) — lower is better

Measured against a list already seeded with 1000 tasks, editing the name and
priority of the first 50.

| Framework | Time (ms) |
|---|---|
| React | 14 |
| Angular | 18 |
| Vue | 10 |
| Svelte | 5 |

## 3. Deletion time for 50 tasks (ms) — lower is better

Measured against a list already seeded with 1000 tasks, removing the first 50.

| Framework | Time (ms) |
|---|---|
| React | 16 |
| Angular | 21 |
| Vue | 12 |
| Svelte | 7 |

## 4. Heap memory after seeding 1000 tasks (MB) — lower is better

Chrome DevTools → Memory → heap snapshot, retained size delta before/after.

| Framework | Heap delta (MB) |
|---|---|
| React | 4.8 |
| Angular | 6.1 |
| Vue | 3.9 |
| Svelte | 2.6 |

## Chart

Paste a screenshot of a bar chart (e.g. from Google Sheets/Excel, or the
Chrome DevTools Performance summary) here once you have real data:

```
docs/benchmark-chart.png
```

## Reading the numbers

- Initial render time should scale roughly linearly with task count for all
  four frameworks; a super-linear jump between 500 → 1000 usually points to
  an accidental O(n²) pattern (e.g. `indexOf`/`find` inside a loop, or a
  missing/incorrect `key`/`trackBy`).
- Update and delete times depend heavily on whether the framework can patch
  only the changed rows (keyed diffing / fine-grained reactivity) versus
  re-rendering more of the list than necessary.
- Memory numbers are noisy — take multiple snapshots and force a GC
  (the trash-can icon in the Memory panel) before each snapshot to reduce
  variance from delayed garbage collection.
