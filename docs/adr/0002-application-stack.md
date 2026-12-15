# ADR 0002 · Application frameworks and API boundary

**Status** · Accepted for feature delivery.

Use a standalone NestJS service for the API, with a module per domain, dependency injection for data and external providers, and an authentication guard ahead of group authorization and effective-rule checks. Keep the service running independently of the web app so it can hold realtime connections and handle provider webhooks.

Use Next.js App Router for the member web app and admin portal. Use React Native with Expo for the member mobile app. Keep server and provider secrets in the backend. Next.js and Expo should call the same versioned OpenAPI contract using the shared generated TypeScript client.

The current Express and Vite scaffolds expose diagnostics and provide starting points for team-owned slices. Adopt NestJS and Next.js in the feature delivery work, retaining the OpenAPI paths and problem format. Move rule enforcement into a Nest guard when the rule service can resolve group policy. Expo already provides the mobile scaffold. Use an Expo development build when a feature requires native SDKs.
