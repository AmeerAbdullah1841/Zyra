import { Router } from "express";
import { tasks } from "../data/mockData.js";
import type { TaskStatus } from "../types.js";

const VALID_STATUSES: TaskStatus[] = ["todo", "in_progress", "completed"];

const router = Router();

router.patch("/:taskId/status", (req, res) => {
  const { status } = req.body as { status?: string };

  if (!status || !VALID_STATUSES.includes(status as TaskStatus)) {
    res.status(400).json({
      error: "Invalid status. Must be one of: todo, in_progress, completed",
      requestId: req.requestId,
    });
    return;
  }

  const taskIndex = tasks.findIndex((task) => task.id === req.params.taskId);

  if (taskIndex === -1) {
    res.status(404).json({ error: "Task not found", requestId: req.requestId });
    return;
  }

  tasks[taskIndex] = {
    ...tasks[taskIndex],
    status: status as TaskStatus,
    updatedAt: new Date().toISOString(),
  };

  res.json(tasks[taskIndex]);
});

export default router;
