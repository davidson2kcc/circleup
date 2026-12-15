import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requireRule } from "../../middleware/requireRule.js";

export const mediaRouter = Router();

mediaRouter.get("/health", (_req, res) => {
  res.json({ module: "media", owner: "member-3", status: "ready" });
});

mediaRouter.get("/:groupId", requireAuth, requireRule("mediaEnabled"), (_req, res) => {
  res.json({ items: [] });
});

