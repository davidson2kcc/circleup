import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requireRule } from "../../middleware/requireRule.js";

export const expensesRouter = Router();

expensesRouter.get("/health", (_req, res) => {
  res.json({ module: "expenses", owner: "member-3", status: "ready" });
});

expensesRouter.get("/:groupId", requireAuth, requireRule("expensesEnabled"), (_req, res) => {
  res.json({ expenses: [], balances: [] });
});

