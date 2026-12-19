import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { items, users } from "../src/server/core/schema";

const SEED_EMAIL = "test@example.com";

async function main(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to run seed script in production");
  }
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required");
  const client = postgres(url, { prepare: false });
  const db = drizzle(client);
  await db
    .insert(users)
    .values({ name: "Demo User", email: SEED_EMAIL, emailVerified: true })
    .onConflictDoNothing({ target: users.email });
  const [user] = await db.select().from(users).where(eq(users.email, SEED_EMAIL));
  if (!user) throw new Error("No seed user");
  const existing = await db.select({ id: items.id }).from(items).where(eq(items.userId, user.id));
  if (existing.length > 0) {
    await client.end();
    console.log(`Seed skipped: ${SEED_EMAIL} already has ${existing.length} items`);
    return;
  }
  const rows = Array.from({ length: 20 }, (_, i) => ({
    userId: user.id,
    title: `Sample item ${i + 1}`,
    description: `Seeded description ${i + 1}`,
    status: (["todo", "in_progress", "done"] as const)[i % 3],
  }));
  await db.insert(items).values(rows);
  await client.end();
  console.log(`Seeded ${SEED_EMAIL} with 20 items`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
