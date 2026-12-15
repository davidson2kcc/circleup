import { createCircleUpClient } from "@circleup/api-client";

export function createMobileApi(getAccessToken?: () => string | undefined) {
  return createCircleUpClient(
    process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000",
    getAccessToken
  );
}
