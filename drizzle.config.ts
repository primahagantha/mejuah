import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/server/core/schema.ts",
  out: "./drizzle/migrations",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
  strict: true,
  verbose: true,
});
