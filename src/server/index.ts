import { Hono } from "hono";
import { errorHandler, notFound } from "./middleware/error";
import { requestLogger } from "./middleware/logger";
import { healthRoutes } from "./routes/health";

export type Env = { Variables: { requestId: string; user?: unknown } };

export function createApp(): Hono<Env> {
  const app = new Hono<Env>().basePath("/api");
  app.use("*", requestLogger);
  app.route("/health", healthRoutes);
  app.notFound(notFound);
  app.onError(errorHandler);
  return app;
}

export const app = createApp();
export type AppType = typeof app;
