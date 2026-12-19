import { Hono } from "hono";
import { getUser, requireAuth } from "../middleware/auth";

export const meRoutes = new Hono().use("*", requireAuth).get("/", (c) => {
  c.header("Cache-Control", "private, no-cache");
  return c.json({ user: getUser(c) });
});
