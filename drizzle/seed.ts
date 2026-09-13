import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { items, users } from "../src/server/core/schema";

async function main(): Promise<void> {
  const client = postgres(process.env.DATABASE_URL ?? "", { prepare: false });
  const db = drizzle(client);
  const [user] = await db
    .insert(users)
    .values({ name: "Test User", email: "test@example.com", emailVerified: true })
    .onConflictDoNothing()
    .returning();
  const userId = user?.id ?? (await db.select().from(users))[0]?.id;
  if (!userId) throw new Error("No seed user");
  const rows = Array.from({ length: 20 }, (_, i) => ({
    userId,
    title: `Sample item ${i + 1}`,
    description: `Seeded description ${i + 1}`,
    status: (["todo", "in_progress", "done"] as const)[i % 3],
  }));
  await db.insert(items).values(rows);
  await client.end();
  console.log("Seeded test@example.com with 20 items");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
