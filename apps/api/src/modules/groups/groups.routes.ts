import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";

export const groupsRouter = Router();

groupsRouter.get("/health", (_req, res) => {
  res.json({ module: "groups", owner: "member-1", status: "ready" });
});

groupsRouter.get("/", requireAuth, (_req, res) => {
  res.json({ groups: [] });
});

