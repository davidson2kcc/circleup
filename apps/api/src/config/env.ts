import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config({ path: fileURLToPath(new URL("../../../../.env", import.meta.url)) });

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 4000),
  databaseUrl:
    process.env.DATABASE_URL ?? "postgresql://circleup:circleup_dev@localhost:5432/circleup",
  redisUrl: process.env.REDIS_URL ?? "redis://localhost:6379",
  jwtSecret: process.env.JWT_SECRET ?? "replace-with-local-dev-secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d"
};
