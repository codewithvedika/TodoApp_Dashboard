import { useEffect, useMemo, useState } from "react";
import TaskForm from "./components/TaskForm.jsx";
import TaskItem from "./components/TaskItem.jsx";
import FilterBar from "./components/FilterBar.jsx";
import { getTasks, createTask, updateTask, deleteTask } from "./api.js";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load all tasks once; filtering happens client-side for instant,
  // no-reload switching between All / Active / Completed.
  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    setLoading(true);
    setError("");
    try {
      const data = await getTasks("all");
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(title) {
    try {
      const newTask = await createTask(title);
      setTasks((prev) => [newTask, ...prev]);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggle(id, completed) {
    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t._id === id ? { ...t, completed } : t))
    );
    try {
      await updateTask(id, { completed });
    } catch (err) {
      setError(err.message);
      loadTasks(); // revert by re-syncing with server
    }
  }

  async function handleEdit(id, title) {
    setTasks((prev) => prev.map((t) => (t._id === id ? { ...t, title } : t)));
    try {
      await updateTask(id, { title });
    } catch (err) {
      setError(err.message);
      loadTasks();
    }
  }

  async function handleDelete(id) {
    const prevTasks = tasks;
    setTasks((prev) => prev.filter((t) => t._id !== id));
    try {
      await deleteTask(id);
    } catch (err) {
      setError(err.message);
      setTasks(prevTasks); // revert on failure
    }
  }

  const filteredTasks = useMemo(() => {
    if (filter === "active") return tasks.filter((t) => !t.completed);
    if (filter === "completed") return tasks.filter((t) => t.completed);
    return tasks;
  }, [tasks, filter]);

  const counts = useMemo(
    () => ({
      all: tasks.length,
      active: tasks.filter((t) => !t.completed).length,
      completed: tasks.filter((t) => t.completed).length,
    }),
    [tasks]
  );

  return (
    <div className="app">
      <header className="app-header">
        <h1>✅ To-Do App</h1>
      </header>

      <TaskForm onAdd={handleAdd} />

      <FilterBar current={filter} onChange={setFilter} counts={counts} />

      {error && <p className="error-message">{error}</p>}

      {loading ? (
        <p className="loading-message">Loading tasks…</p>
      ) : filteredTasks.length === 0 ? (
        <p className="empty-state">
          {filter === "all"
            ? "No tasks yet. Add your first task above 👆"
            : `No ${filter} tasks.`}
        </p>
      ) : (
        <ul className="task-list">
          {filteredTasks.map((task) => (
            <TaskItem
              key={task._id}
              task={task}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onEdit={handleEdit}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
