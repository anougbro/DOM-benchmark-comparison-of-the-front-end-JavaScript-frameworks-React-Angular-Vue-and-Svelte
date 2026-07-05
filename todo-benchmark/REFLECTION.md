# Reflection Report

The main challenge was making the comparison fair rather than making any one
framework look fast. Naive timing — just measuring how long the JS handler
took — flatters frameworks that defer work (like batching updates for the
next tick), because it stops the clock before the browser has actually
painted anything. All four apps here instead wait for the framework's own
"flushed" signal (`nextTick`, `tick`, a post-render `useEffect`, or zone.js
stabilization) plus a settled animation frame, so the numbers reflect what
the user actually sees rather than a fragment of the total cost. Keyed lists
(`key`, `:key`, `(id)`, `trackBy`) also had to be applied consistently — leave
one framework's list unkeyed and its update/delete numbers become
meaningless, since the DOM would be rebuilt rather than patched.

Each framework's update model shows up directly in the results. Svelte
compiles bindings into direct DOM mutations with no runtime diffing, so it
has the least per-update overhead, especially as list size grows. Vue's
fine-grained reactive proxies track exactly which values changed and patch
only the affected nodes, landing close behind Svelte. React and Angular both
re-render more broadly by default — a full virtual-DOM diff for React, a
change-detection pass for Angular's zone.js — which costs more at 1000 items
but is easy to reason about and debug.

In practice: Svelte wins initial render and bulk update/delete at every list
size because it skips the diffing step entirely. Vue is close behind due to
its reactive proxy system. React and Angular are more comparable to each
other, with Angular's overhead concentrated in change-detection cost during
large seeds, and React's concentrated in reconciliation. All four remain
fast enough for realistic to-do list sizes (well under 100ms for 1000 items);
the differences matter far more at the scale of virtualized data grids or
real-time dashboards than in this exercise's task list.
