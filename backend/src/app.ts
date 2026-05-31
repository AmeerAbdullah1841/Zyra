import cors from "cors";
import express from "express";
import { students } from "./data/mockData.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { requestIdMiddleware } from "./middleware/requestId.js";
import { requestLoggerMiddleware } from "./middleware/requestLogger.js";
import studentsRouter from "./routes/students.js";
import tasksRouter from "./routes/tasks.js";

export function createApp() {
  const app = express();

  app.use(requestIdMiddleware);
  app.use(requestLoggerMiddleware);
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/students", (_req, res) => {
    res.json(
      students.map(({ id, name, grade, enrollmentStatus }) => ({
        id,
        name,
        grade,
        enrollmentStatus,
      }))
    );
  });

  app.use("/students", studentsRouter);
  app.use("/tasks", tasksRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
