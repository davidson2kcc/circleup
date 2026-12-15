import { createCircleUpClient } from "@circleup/api-client";

export function createWebApi(getAccessToken?: () => string | undefined) {
  return createCircleUpClient(
    import.meta.env.VITE_API_URL ?? "http://localhost:4000",
    getAccessToken
  );
}
