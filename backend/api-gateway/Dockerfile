FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json tsconfig.json ./
COPY backend/packages ./backend/packages
COPY backend/api-gateway ./backend/api-gateway

RUN npm ci --workspace=@kokom/api-gateway --include-workspace-root
RUN npm run build:packages && npm run build --workspace=@kokom/api-gateway

FROM node:22-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY backend/packages ./backend/packages
COPY backend/api-gateway/package.json ./backend/api-gateway/package.json

RUN npm ci --omit=dev --workspace=@kokom/api-gateway --include-workspace-root

COPY --from=builder /app/backend/packages ./backend/packages
COPY --from=builder /app/backend/api-gateway/dist ./backend/api-gateway/dist

USER node
EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --retries=3 --start-period=10s \
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1

CMD ["node", "backend/api-gateway/dist/server.js"]
