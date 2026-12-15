FROM node:22-alpine AS builder

ARG SERVICE_DIR=backend/services/service-template
ARG SERVICE_PKG=@kokom/service-template

WORKDIR /app

COPY package.json package-lock.json tsconfig.json ./
COPY backend/packages ./backend/packages
COPY ${SERVICE_DIR} ./${SERVICE_DIR}

RUN npm ci --workspace=${SERVICE_PKG} --include-workspace-root
RUN npm run build:packages && npm run build --workspace=${SERVICE_PKG}

FROM node:22-alpine AS runner

ARG SERVICE_DIR=backend/services/service-template
ARG SERVICE_PKG=@kokom/service-template

WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY backend/packages ./backend/packages
COPY ${SERVICE_DIR}/package.json ./${SERVICE_DIR}/package.json

RUN npm ci --omit=dev --workspace=${SERVICE_PKG} --include-workspace-root

COPY --from=builder /app/backend/packages ./backend/packages
COPY --from=builder /app/${SERVICE_DIR}/dist ./${SERVICE_DIR}/dist

USER node
EXPOSE 3001

HEALTHCHECK --interval=15s --timeout=5s --retries=3 --start-period=10s \
  CMD wget -qO- http://127.0.0.1:3001/health || exit 1

CMD ["node", "dist/server.js"]
