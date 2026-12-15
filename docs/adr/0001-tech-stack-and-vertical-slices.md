# ADR 0001 · TypeScript and domain ownership

**Status** · Superseded by [ADR 0002](0002-application-stack.md) for application frameworks and [ADR 0003](0003-data-and-realtime.md) for infrastructure.

The initial scaffold established TypeScript and vertical slices across the API, member web app, admin portal, and Expo app. It uses npm workspaces, Express for API route skeletons, and React/Vite for the web skeletons. Each member owns their feature across platforms. Shared rule constants live in `packages/shared`.
