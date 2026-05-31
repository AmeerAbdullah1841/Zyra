import type { NextFunction, Request, Response } from "express";
import { AppError } from "../lib/AppError.js";
import { logger } from "../lib/logger.js";

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: "Not found",
    requestId: req.requestId,
  });
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const requestId = req.requestId ?? "unknown";

  if (err instanceof AppError) {
    logger.warn("operational error", {
      requestId,
      statusCode: err.statusCode,
      message: err.message,
    });

    res.status(err.statusCode).json({
      error: err.message,
      requestId,
    });
    return;
  }

  const message = err instanceof Error ? err.message : "Internal server error";

  logger.error("unexpected error", {
    requestId,
    message,
    stack: err instanceof Error ? err.stack : undefined,
  });

  res.status(500).json({
    error: "Internal server error",
    requestId,
  });
}
