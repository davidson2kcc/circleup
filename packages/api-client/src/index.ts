import createClient from "openapi-fetch";
import type { paths } from "./schema.generated.js";

export type { components, operations, paths } from "./schema.generated.js";

export function createCircleUpClient(baseUrl: string, getAccessToken?: () => string | undefined) {
  const client = createClient<paths>({ baseUrl });

  if (getAccessToken) {
    client.use({
      onRequest({ request, schemaPath }) {
        if (
          schemaPath === "/health" ||
          schemaPath.endsWith("/health") ||
          schemaPath === "/api/v1/auth/login" ||
          schemaPath === "/api/v1/auth/signup"
        )
          return;

        const token = getAccessToken();
        if (token) request.headers.set("Authorization", `Bearer ${token}`);
      }
    });
  }

  return client;
}
