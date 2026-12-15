import type { Server } from "node:http";
import { once } from "node:events";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

let server: Server;
let baseUrl: string;

beforeAll(async () => {
  server = createApp().listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (address === null || typeof address === "string") throw new Error("No HTTP port assigned");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve()))
  );
});

async function expectProblem(response: Response, status: number, code: string) {
  const requestId = response.headers.get("X-Request-Id");
  expect(response.status).toBe(status);
  expect(response.headers.get("Content-Type")).toMatch(/^application\/problem\+json\b/);
  expect(requestId).toMatch(/^[0-9a-f-]{36}$/);
  expect(await response.json()).toMatchObject({ type: "about:blank", status, code, requestId });
}

describe("shared API foundation", () => {
  it("serves public diagnostics and a request ID", async () => {
    const response = await fetch(`${baseUrl}/health`);
    expect(response.status).toBe(200);
    expect(response.headers.get("X-Request-Id")).toMatch(/^[0-9a-f-]{36}$/);
    expect(await response.json()).toEqual({ service: "circleup-api", status: "ok" });
  });

  it("rejects anonymous requests to scaffold routes", async () => {
    const response = await fetch(`${baseUrl}/api/v1/groups`);
    expect(response.headers.get("WWW-Authenticate")).toBe("Bearer");
    await expectProblem(response, 401, "AUTHENTICATION_REQUIRED");
  });

  it("refuses feature access when presented with an unverified token", async () => {
    const response = await fetch(`${baseUrl}/api/v1/groups`, {
      headers: { Authorization: "Bearer test-token" }
    });
    await expectProblem(response, 501, "AUTHENTICATION_NOT_IMPLEMENTED");
  });

  it("returns the same problem format for a missing route and malformed JSON", async () => {
    await expectProblem(await fetch(`${baseUrl}/missing`), 404, "NOT_FOUND");
    const response = await fetch(`${baseUrl}/api/v1/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{"
    });
    await expectProblem(response, 400, "INVALID_JSON");
  });
});
