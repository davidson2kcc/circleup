import type { Request, Response } from "express";
import { sendProblem } from "./http.js";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: "member" | "admin";
    region: string;
  };
}

export function requireAuth(req: AuthenticatedRequest, res: Response): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !/^Bearer \S+$/i.test(authHeader)) {
    res.setHeader("WWW-Authenticate", "Bearer");
    sendProblem(res, 401, "AUTHENTICATION_REQUIRED", "Unauthorized");
    return;
  }

  // Sprint 1 will verify credentials and populate req.user before continuing.
  sendProblem(res, 501, "AUTHENTICATION_NOT_IMPLEMENTED", "Not Implemented");
}
