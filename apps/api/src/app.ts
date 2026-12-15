import cors from "cors";
import express from "express";
import helmet from "helmet";
import { handleHttpError, requestContext, sendProblem } from "./middleware/http.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { callsRouter } from "./modules/calls/calls.routes.js";
import { eventsRouter } from "./modules/events/events.routes.js";
import { expensesRouter } from "./modules/expenses/expenses.routes.js";
import { groupsRouter } from "./modules/groups/groups.routes.js";
import { locationRouter } from "./modules/location/location.routes.js";
import { mediaRouter } from "./modules/media/media.routes.js";
import { reportsRouter } from "./modules/reports/reports.routes.js";
import { rulesRouter } from "./modules/rules/rules.routes.js";

export function createApp() {
  const app = express();

  app.use(requestContext);
  app.use(helmet());
  app.use(cors({ exposedHeaders: ["X-Request-Id"] }));
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ service: "circleup-api", status: "ok" });
  });

  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/groups", groupsRouter);
  app.use("/api/v1/rules", rulesRouter);
  app.use("/api/v1/location", locationRouter);
  app.use("/api/v1/calls", callsRouter);
  app.use("/api/v1/expenses", expensesRouter);
  app.use("/api/v1/media", mediaRouter);
  app.use("/api/v1/events", eventsRouter);
  app.use("/api/v1/reports", reportsRouter);

  app.use((_req, res) => sendProblem(res, 404, "NOT_FOUND", "Not Found"));
  app.use(handleHttpError);

  return app;
}
