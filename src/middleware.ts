import type { NextFunction, Request, Response } from "express";
import { extractBearerToken, verifyAdminToken } from "./auth.js";

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = extractBearerToken(req.headers.authorization);
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}
