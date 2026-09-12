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

const apiRoutes = new Hono<Env>()
  .route("/health", healthRoutes)
  .route("/items", itemsRoutes)
  .route("/storage", storageRoutes)
  .route("/me", meRoutes);

export type AppType = typeof apiRoutes;

export function createApp() {
  const app = new Hono<Env>().basePath("/api");
  app.use("*", requestLogger);
  app.use("*", headersMiddleware);
  app.use("*", corsMiddleware);
  app.use("*", originMiddleware);
  app.use("*", rateLimitMiddleware);
  app.route("/", apiRoutes);
  app.on(["POST", "GET"], "/auth/*", (c) => auth.handler(c.req.raw));
  app.notFound(notFound);
  app.onError(errorHandler);
  return app;
}

export const app = createApp();
