import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";

export const rulesRouter = Router();

rulesRouter.get("/health", (_req, res) => {
  res.json({ module: "rules", owner: "member-1", status: "ready" });
});

rulesRouter.get("/effective", requireAuth, (_req, res) => {
  res.json({ rules: {} });
});

