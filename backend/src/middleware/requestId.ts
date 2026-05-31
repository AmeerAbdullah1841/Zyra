import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

export function requestIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const incomingId = req.header("x-request-id");
  req.requestId = incomingId && incomingId.trim().length > 0 ? incomingId : randomUUID();
  req.startTime = Date.now();
  res.setHeader("X-Request-Id", req.requestId);
  next();
}
