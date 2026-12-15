import { randomUUID } from "node:crypto";
import type { ErrorRequestHandler, RequestHandler, Response } from "express";

export const requestContext: RequestHandler = (req, res, next) => {
  const requestId = randomUUID();
  const startedAt = performance.now();
  res.locals.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);

  res.on("finish", () => {
    console.info(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info",
        event: "http.request_completed",
        requestId,
        method: req.method,
        status: res.statusCode,
        durationMs: Math.round(performance.now() - startedAt)
      })
    );
  });
  next();
};

export function sendProblem(res: Response, status: number, code: string, title: string): void {
  res.status(status).type("application/problem+json").json({
    type: "about:blank",
    status,
    code,
    title,
    requestId: res.locals.requestId
  });
}

export const handleHttpError: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(new Error("HTTP response failed after headers were sent"));
    return;
  }

  const type = error && typeof error === "object" && "type" in error ? error.type : undefined;
  if (type === "entity.parse.failed") {
    sendProblem(res, 400, "INVALID_JSON", "Bad Request");
  } else if (type === "entity.too.large") {
    sendProblem(res, 413, "REQUEST_TOO_LARGE", "Content Too Large");
  } else if (type === "charset.unsupported" || type === "encoding.unsupported") {
    sendProblem(res, 415, "UNSUPPORTED_MEDIA_TYPE", "Unsupported Media Type");
  } else {
    sendProblem(res, 500, "INTERNAL_ERROR", "Internal Server Error");
  }
};
