import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requireRule } from "../../middleware/requireRule.js";

export const eventsRouter = Router();

eventsRouter.get("/health", (_req, res) => {
  res.json({ module: "events", owner: "member-3", status: "ready" });
});

eventsRouter.get("/:groupId", requireAuth, requireRule("eventsEnabled"), (_req, res) => {
  res.json({ events: [] });
});

