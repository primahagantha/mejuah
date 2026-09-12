import { Hono } from "hono";
import { auth } from "./auth";
import { corsMiddleware } from "./middleware/cors";
import { errorHandler, notFound } from "./middleware/error";
import { headersMiddleware } from "./middleware/headers";
import { requestLogger } from "./middleware/logger";
import { originMiddleware } from "./middleware/origin";
import { rateLimitMiddleware } from "./middleware/rate-limit";
import { healthRoutes } from "./routes/health";
import { itemsRoutes } from "./routes/items";
import { meRoutes } from "./routes/me";
import { storageRoutes } from "./routes/storage";

export type Env = { Variables: { requestId: string; user?: unknown } };

export function createApp(): Hono<Env> {
  const app = new Hono<Env>().basePath("/api");
  app.use("*", requestLogger);
  app.use("*", headersMiddleware);
  app.use("*", corsMiddleware);
  app.use("*", originMiddleware);
  app.use("*", rateLimitMiddleware);
  app.route("/health", healthRoutes);
  app.route("/items", itemsRoutes);
  app.route("/storage", storageRoutes);
  app.route("/me", meRoutes);
  app.on(["POST", "GET"], "/auth/*", (c) => auth.handler(c.req.raw));
  app.notFound(notFound);
  app.onError(errorHandler);
  return app;
}

export const app = createApp();
export type AppType = typeof app;
