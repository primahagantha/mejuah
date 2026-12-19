import { Hono } from "hono";

export const healthRoutes = new Hono().get("/", (c) => {
  c.header("Cache-Control", "public, max-age=15, stale-while-revalidate=45");
  return c.json({ status: "ok", ts: new Date().toISOString() });
});
