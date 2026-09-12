import { cors } from "hono/cors";
import { corsOrigins } from "../core/env";

export const corsMiddleware = cors({
  origin: (origin) => (corsOrigins.includes(origin) ? origin : (corsOrigins[0] ?? "")),
  allowMethods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  allowHeaders: ["Content-Type", "Authorization", "x-request-id"],
  credentials: true,
  maxAge: 600,
});
