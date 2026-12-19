import { execSync } from "node:child_process";
import postgres from "postgres";

async function main(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to reset database in production");
  }
  if (!process.argv.includes("--force")) {
    throw new Error("Pass --force to confirm dropping the public schema");
  }
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required");
  const client = postgres(url, { prepare: false });
  await client.unsafe("drop schema public cascade; create schema public;");
  await client.end();
  execSync("npx drizzle-kit migrate", { stdio: "inherit" });
  execSync("npx tsx drizzle/seed.ts", { stdio: "inherit" });
  console.log("Database reset, migrated, and seeded");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
