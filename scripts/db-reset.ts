import { execSync } from "node:child_process";
import postgres from "postgres";

async function main(): Promise<void> {
  const url = process.env.DATABASE_URL ?? "";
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
