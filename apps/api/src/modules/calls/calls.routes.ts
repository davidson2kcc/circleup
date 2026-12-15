import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requireRule } from "../../middleware/requireRule.js";

export const callsRouter = Router();

callsRouter.get("/health", (_req, res) => {
  res.json({ module: "calls", owner: "member-2", status: "ready" });
});

callsRouter.get("/:groupId/active", requireAuth, requireRule("callsEnabled"), (_req, res) => {
  res.json({ activeCall: null });
});

