const express = require("express");
const { randomUUID } = require("node:crypto");

const app = express();
const port = process.env.PORT || 3000;
const ALLOWED_STATUSES = ["active", "done", "skipped"];

app.use(express.json());

let tasks = [
  {
    id: randomUUID(),
    text: "Set up Express server",
    status: "done",
  },
];

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/tasks", (req, res) => {
  res.status(200).json(tasks);
});

app.post("/tasks", (req, res) => {
  const trimmed = typeof req.body?.text === "string" ? req.body.text.trim() : "";

  if (!trimmed) {
    return res.status(400).json({ error: "Task text is required" });
  }

  const newTask = {
    id: randomUUID(),
    text: trimmed,
    status: "active",
  };

  tasks.push(newTask);
  res.status(201).json(newTask);
});

app.patch("/tasks/:id", (req, res) => {
  const task = tasks.find((t) => t.id === req.params.id);

  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }

  if (req.body?.status !== undefined) {
    if (!ALLOWED_STATUSES.includes(req.body.status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    task.status = req.body.status;
  }

  if (req.body?.text !== undefined) {
    if (typeof req.body.text !== "string" || !req.body.text.trim()) {
      return res.status(400).json({ error: "Task text cannot be empty" });
    }
    task.text = req.body.text.trim();
  }

  res.status(200).json(task);
});

app.delete("/tasks/:id", (req, res) => {
  const index = tasks.findIndex((t) => t.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Task not found" });
  }

  tasks.splice(index, 1);
  res.status(200).json({ deleted: true, id: req.params.id });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});