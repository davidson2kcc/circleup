import { Router } from "express";

export const authRouter = Router();

authRouter.get("/health", (_req, res) => {
  res.json({ module: "auth", owner: "member-1", status: "ready" });
});

