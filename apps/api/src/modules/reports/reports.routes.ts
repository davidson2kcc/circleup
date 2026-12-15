import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { sendProblem } from "../../middleware/http.js";

export const reportsRouter = Router();

reportsRouter.get("/health", (_req, res) => {
  res.json({ module: "reports", owner: "member-1", status: "ready" });
});

reportsRouter.get("/", requireAuth, (_req, res) => {
  sendProblem(res, 501, "REPORTS_NOT_IMPLEMENTED", "Not Implemented");
});
