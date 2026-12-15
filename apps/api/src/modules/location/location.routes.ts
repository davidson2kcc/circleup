import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requireRule } from "../../middleware/requireRule.js";

export const locationRouter = Router();

locationRouter.get("/health", (_req, res) => {
  res.json({ module: "location", owner: "member-2", status: "ready" });
});

locationRouter.get("/:groupId", requireAuth, requireRule("locationEnabled"), (_req, res) => {
  res.json({ pins: [] });
});

