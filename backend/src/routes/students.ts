import { Router } from "express";
import {
  computePriorities,
  computeUrgencyLevel,
  messages,
  students,
  tasks,
} from "../data/mockData.js";
import type { ActionCenterResponse } from "../types.js";

const router = Router();

router.get("/:id/action-center", (req, res) => {
  const student = students.find((s) => s.id === req.params.id);

  if (!student) {
    res.status(404).json({ error: "Student not found", requestId: req.requestId });
    return;
  }

  const studentTasks = tasks.filter((task) => task.studentId === student.id);
  const unreadMessagesCount = messages.filter(
    (message) => message.studentId === student.id && !message.read
  ).length;

  const response: ActionCenterResponse = {
    student,
    tasks: studentTasks,
    unreadMessagesCount,
    urgencyLevel: computeUrgencyLevel(student, studentTasks),
    priorities: computePriorities(studentTasks),
  };

  res.json(response);
});

export default router;
