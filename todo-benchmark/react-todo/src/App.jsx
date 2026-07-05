import { useEffect, useRef, useState } from "react";
import { generateTasks, afterPaint } from "./benchmark.js";

let nextId = 1;

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [name, setName] = useState("");
  const [priority, setPriority] = useState("medium");
  const [results, setResults] = useState([]);
  const pending = useRef(null);

  // Fires after every render. If a measurement was armed before the state
  // update that caused this render, close it out once the frame has painted.
  useEffect(() => {
    if (pending.current) {
      const { label, start, count } = pending.current;
      pending.current = null;
      afterPaint(() => {
        const dt = performance.now() - start;
        setResults((r) => [{ label, count, ms: dt.toFixed(2) }, ...r].slice(0, 12));
        console.log(`[React] ${label} (${count} items): ${dt.toFixed(2)}ms`);
      });
    }
  });

  function measured(label, count, updateFn) {
    const start = performance.now();
    pending.current = { label, start, count };
    updateFn();
  }

  function addTask() {
    if (!name.trim()) return;
    setTasks((t) => [...t, { id: nextId++, name: name.trim(), priority }]);
    setName("");
  }

  function updateTask(id, patch) {
    setTasks((t) => t.map((task) => (task.id === id ? { ...task, ...patch } : task)));
  }

  function removeTask(id) {
    setTasks((t) => t.filter((task) => task.id !== id));
  }

  function seed(n) {
    measured(`Render ${n}`, n, () => {
      const fresh = generateTasks(n, nextId);
      nextId += n;
      setTasks(fresh);
    });
  }

  function bulkUpdate(n) {
    measured(`Update ${n}`, n, () => {
      setTasks((t) =>
        t.map((task, i) =>
          i < n ? { ...task, name: task.name + " (edited)", priority: "high" } : task
        )
      );
    });
  }

  function bulkDelete(n) {
    measured(`Delete ${n}`, n, () => {
      setTasks((t) => t.slice(n));
    });
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>React <span>To-Do Benchmark</span></h1>
        <span className="tag">React 18</span>
      </header>

      <section className="panel">
        <h2>Add a task</h2>
        <div className="form-row">
          <input
            type="text"
            placeholder="Task name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
          />
          <select value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <button className="primary" onClick={addTask}>Add task</button>
        </div>
      </section>

      <section className="panel">
        <h2>Benchmark controls</h2>
        <div className="bench-grid">
          <button onClick={() => seed(100)}>Render 100</button>
          <button onClick={() => seed(500)}>Render 500</button>
          <button onClick={() => seed(1000)}>Render 1000</button>
          <button onClick={() => bulkUpdate(50)}>Update first 50</button>
          <button className="danger" onClick={() => bulkDelete(50)}>Delete first 50</button>
          <button className="danger" onClick={() => measured("Clear all", tasks.length, () => setTasks([]))}>
            Clear all
          </button>
        </div>
      </section>

      <section className="panel">
        <h2>Tasks <span className="count-pill">({tasks.length})</span></h2>
        {tasks.length === 0 ? (
          <p className="empty-note">No tasks yet — add one above or seed the benchmark.</p>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <li className="task-row" key={task.id}>
                <input
                  type="text"
                  value={task.name}
                  onChange={(e) => updateTask(task.id, { name: e.target.value })}
                />
                <select
                  className={`priority ${task.priority}`}
                  value={task.priority}
                  onChange={(e) => updateTask(task.id, { priority: e.target.value })}
                >
                  <option value="low">low</option>
                  <option value="medium">medium</option>
                  <option value="high">high</option>
                </select>
                <button className="danger" onClick={() => removeTask(task.id)}>Delete</button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel">
        <h2>Measured results (most recent first)</h2>
        {results.length === 0 ? (
          <p className="empty-note">Run a benchmark control above to populate this table.</p>
        ) : (
          <table className="results">
            <thead>
              <tr><th>Operation</th><th>Items</th><th>Time to paint</th></tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <tr key={i}><td>{r.label}</td><td>{r.count}</td><td>{r.ms} ms</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
