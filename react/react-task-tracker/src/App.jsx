import { useState, useEffect } from "react";

import "./App.css";

function App() {
  const [inputText, setInputText] = useState("");

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("tasks");
    return saved ? JSON.parse(saved) : [];
  });

  const [filter, setFilter] = useState("all");

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  function handleAddTask(event) {
    event.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;

    const newTask = {
      id: crypto.randomUUID(),
      text: trimmed,
      status: "active",
    };

    setTasks((prev) => [...prev, newTask]);
    setInputText("");
  }

  function handleToggleDone(id) {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        return {
          ...task,
          status: task.status === "done" ? "active" : "done",
        };
      })
    );
  }

  function handleToggleSkip(id, event) {
    event.stopPropagation();
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        return {
          ...task,
          status: task.status === "skipped" ? "active" : "skipped",
        };
      })
    );
  }

  function handleDeleteTask(id, event) {
    event.stopPropagation();
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  function handleClearCompleted() {
    setTasks((prev) => prev.filter((task) => task.status !== "done"));
  }

  const visibleTasks = tasks.filter((task) => {
    if (filter === "active") return task.status === "active";
    if (filter === "completed") return task.status === "done";
    if (filter === "skipped") return task.status === "skipped";
    return true;
  });

  const completedCount = tasks.filter((task) => task.status === "done").length;
  const remainingCount = tasks.length - completedCount;
  const taskWord = remainingCount === 1 ? "task" : "tasks";

  return (
    <main>
      <h1>Task Tracker</h1>

      <form onSubmit={handleAddTask}>
        <input
          type="text"
          placeholder="Enter a new task..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>

      <div>
        <button
          type="button"
          onClick={() => setFilter("all")}
          disabled={filter === "all"}
        >
          All
        </button>
        <button
          type="button"
          onClick={() => setFilter("active")}
          disabled={filter === "active"}
        >
          Active
        </button>
        <button
          type="button"
          onClick={() => setFilter("completed")}
          disabled={filter === "completed"}
        >
          Completed
        </button>
        <button
          type="button"
          onClick={() => setFilter("skipped")}
          disabled={filter === "skipped"}
        >
          Skipped
        </button>
        <button type="button" onClick={handleClearCompleted}>
          Clear Completed
        </button>
      </div>

      <p>
        {completedCount > 0
          ? `${remainingCount} ${taskWord} left · ${completedCount} completed`
          : `${remainingCount} ${taskWord} left`}
      </p>

      <ul>
        {visibleTasks.map((task) => (
          <li
            key={task.id}
            onClick={() => handleToggleDone(task.id)}
            className={task.status}
          >
            <span>{task.text}</span>
            <button
              type="button"
              onClick={(event) => handleToggleSkip(task.id, event)}
            >
              {task.status === "skipped" ? "Unskip" : "Skip"}
            </button>
            <button
              type="button"
              onClick={(event) => handleDeleteTask(task.id, event)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default App;