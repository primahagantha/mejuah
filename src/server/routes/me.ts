import { Hono } from "hono";
import { getUser, requireAuth } from "../middleware/auth";

export const meRoutes = new Hono()
  .use("*", requireAuth)
  .get("/", (c) => c.json({ user: getUser(c) }));
