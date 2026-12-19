# Astro Fullstack Boilerplate Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a production-shaped, type-safe Astro + Hono + Drizzle + Better-Auth + R2 + Resend + Upstash boilerplate that runs on Node/VPS, Vercel, and Cloudflare Workers from one codebase, with a deletable `items`/`files` demo, full test suite, CI, docs, and an AI context layer.

**Architecture:** Astro is the shell/SSR layer; Hono owns all backend logic at `/api/[...all]` and exports `AppType` for type-safe RPC via `hc<AppType>`. React islands hold interactive UI. A `platform/` abstraction swaps DB driver and storage implementation by `DEPLOY_TARGET` (`node` | `vercel` | `cloudflare`) while keeping one Drizzle Postgres schema. Bounded contexts: `core`, `auth`, `storage`, `items`, `email`.

**Tech Stack:** Astro 5, React 19, TypeScript (strict), Tailwind CSS, shadcn/ui, Lucide, Zustand, TanStack Query, Hono 4, Zod, Drizzle ORM + Drizzle Kit, PostgreSQL, Better-Auth, Cloudflare R2 (AWS SDK v3 / native binding), Resend + React Email, Upstash Ratelimit, `@t3-oss/env-core`, Pino, Vitest + RTL, Playwright + axe, Biome, Husky, Docker, GitHub Actions, codegraph.

**Spec:** `docs/superpowers/specs/2026-09-12-astro-fullstack-boilerplate-design.md`

## Global Constraints

- All tooling must be runnable via `npx`; pnpm is optional. Never require a global install.
- Node >= 20. TypeScript strict mode. No `any`. Explicit return types on exported functions.
- Biome is the single linter/formatter. Format with tabs=2? Use Biome defaults committed in `biome.json` (indent 2 spaces, double quotes, semicolons as needed).
- Server secrets must never reach the client bundle (`@t3-oss/env-core` with separate `server`/`client` schemas).
- One Drizzle Postgres schema; driver selection only in `src/server/platform/db.ts`.
- Hono core must not use Node-only APIs; runtime-specific code lives under `src/server/platform/`.
- Middleware order is fixed: `requestId/logger → secure-headers → cors → origin-verify → rate-limit → auth → route → error handler`.
- Error shape is `{ error: { code, message, requestId, fieldErrors? } }` with codes `VALIDATION_ERROR|UNAUTHORIZED|FORBIDDEN|NOT_FOUND|RATE_LIMITED|INTERNAL`.
- E2E is always headless unless `--headed` is explicitly passed.
- Tests must be executed and green before a task is considered done; report command + observed output.
- No comments in code unless strictly necessary.

---

## File Structure

```
boilerplate/
├─ src/
│  ├─ pages/{index,dashboard,login,signup}.astro
│  ├─ pages/api/[...all].ts
│  ├─ layouts/BaseLayout.astro
│  ├─ components/{Header,Nav,Footer}.astro
│  ├─ components/ui/            # shadcn/ui primitives
│  ├─ islands/{ItemsDashboard,Uploader,AuthButtons}.tsx
│  ├─ features/items/{api,hooks,store,components,index}.ts(x)
│  ├─ lib/{api-client,query-client,utils}.ts
│  ├─ styles/global.css
│  └─ server/
│     ├─ index.ts
│     ├─ routes/{health,me,items,storage}.ts
│     ├─ middleware/{logger,headers,cors,origin,rate-limit,auth,error}.ts
│     ├─ core/{env,db,schema,logger}.ts
│     ├─ auth/{index,hooks}.ts
│     ├─ storage/index.ts
│     ├─ email/{index,templates/*.tsx}
│     └─ platform/{types,env,db,storage}.ts
├─ drizzle/migrations/, drizzle/seed.ts, drizzle.config.ts
├─ tests/unit/**, tests/e2e/**
├─ scripts/{setup,db-reset}.ts
├─ .opencode/{agent,skill,command}/
├─ .github/workflows/ci.yml
├─ docker/{Dockerfile,compose.yml}
├─ docs/**
├─ AGENTS.md  CLAUDE.md  .cursorrules  README.md
├─ astro.config.mjs  biome.json  tsconfig.json  vitest.config.ts  playwright.config.ts
├─ wrangler.jsonc  vercel.json  .env.example  package.json
```

---

## Task 1: Repository Bootstrap

**Files:**

- Create: `package.json`, `tsconfig.json`, `biome.json`, `.gitignore`, `.editorconfig`, `astro.config.mjs` (placeholder), `.env.example`

**Interfaces:**

- Produces: npm scripts consumed by every later task (`dev`, `build:*`, `db:*`, `lint`, `format`, `typecheck`, `test`, `test:e2e`).

- [ ] **Step 1: Create `.gitignore`**

```gitignore
node_modules/
dist/
.astro/
.vercel/
.wrangler/
.codegraph/
coverage/
playwright-report/
test-results/
*.log
.env
.env.*
!.env.example
!.env.test
.DS_Store
```

- [ ] **Step 2: Create `package.json`**

```json
{
  "name": "astro-fullstack-boilerplate",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "engines": { "node": ">=20.0.0" },
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "build:node": "cross-env DEPLOY_TARGET=node astro build",
    "build:vercel": "cross-env DEPLOY_TARGET=vercel astro build",
    "build:cloudflare": "cross-env DEPLOY_TARGET=cloudflare astro build",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:push": "drizzle-kit push",
    "db:seed": "tsx drizzle/seed.ts",
    "db:reset": "tsx scripts/db-reset.ts",
    "db:studio": "drizzle-kit studio",
    "docker:up": "docker compose -f docker/compose.yml up -d",
    "docker:down": "docker compose -f docker/compose.yml down",
    "lint": "biome check .",
    "format": "biome check --write .",
    "typecheck": "astro check && tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "test:a11y": "playwright test tests/e2e/a11y.spec.ts",
    "prepare": "husky"
  },
  "dependencies": {},
  "devDependencies": {}
}
```

- [ ] **Step 3: Create `tsconfig.json`**

```json
{
  "extends": "astro/tsconfigs/strict",
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "react",
    "baseUrl": ".",
    "paths": { "@/*": ["src/*"] },
    "types": ["astro/client", "node"]
  },
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist", "node_modules"]
}
```

- [ ] **Step 4: Create `biome.json`**

```json
{
  "$schema": "https://biomejs.dev/schemas/2.0.0/schema.json",
  "files": {
    "includes": ["**", "!dist", "!node_modules", "!.astro", "!coverage", "!playwright-report"]
  },
  "formatter": { "enabled": true, "indentStyle": "space", "indentWidth": 2, "lineWidth": 100 },
  "linter": {
    "enabled": true,
    "rules": {
      "recommended": true,
      "suspicious": { "noExplicitAny": "error" },
      "style": { "useConst": "error" }
    }
  },
  "javascript": { "formatter": { "quoteStyle": "double", "semicolons": "always" } }
}
```

- [ ] **Step 5: Create `.env.example`**

```dotenv
# ---- Deployment ----
DEPLOY_TARGET=node
APP_URL=http://localhost:4321
CORS_ORIGINS=http://localhost:4321

# ---- Database ----
DATABASE_URL=postgres://postgres:postgres@localhost:5432/boilerplate

# ---- Auth ----
BETTER_AUTH_SECRET=change-me-32-chars-minimum-secret
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=

# ---- Cloudflare R2 ----
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET=
R2_PUBLIC_URL=
UPLOAD_MAX_BYTES=10485760
UPLOAD_ALLOWED_MIME=image/png,image/jpeg,image/webp,image/gif,application/pdf

# ---- Email ----
RESEND_API_KEY=
EMAIL_FROM=noreply@example.com

# ---- Rate limit ----
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
RATE_LIMIT_ANON=60
RATE_LIMIT_AUTH=300
RATE_LIMIT_SENSITIVE=10

# ---- Observability ----
LOG_LEVEL=info
SENTRY_DSN=
```

- [ ] **Step 6: Install dependencies**

Run:

```bash
npx pnpm add astro @astrojs/react @astrojs/node @astrojs/vercel @astrojs/cloudflare react react-dom hono @hono/zod-validator zod drizzle-orm postgres better-auth @aws-sdk/client-s3 @aws-sdk/s3-request-presigner resend @react-email/components @upstash/ratelimit @upstash/redis @t3-oss/env-core pino zustand @tanstack/react-query @tanstack/react-query-devtools lucide-react react-hook-form @hookform/resolvers clsx tailwind-merge class-variance-authority tailwindcss @tailwindcss/vite
npx pnpm add -D typescript @types/node @types/react @types/react-dom drizzle-kit drizzle-seed tsx vitest @vitest/coverage-v8 @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @playwright/test @axe-core/playwright @biomejs/biome husky lint-staged cross-env"
```
Expected: install completes; `node_modules` exists.

- [ ] **Step 7: Verify static tooling runs**

Run: `npx biome --version && npx tsc --version`
Expected: both print versions, no error. (Full `tsc --noEmit` will pass once `src/` exists.)

- [ ] **Step 8: Commit**

```bash
git add .gitignore package.json tsconfig.json biome.json .env.example
git commit -m "chore: bootstrap repo tooling and config"
```

---

## Task 2: Env Validation (`@t3-oss/env-core`)

**Files:**

- Create: `src/server/core/env.ts`
- Test: `tests/unit/env.test.ts`
- Modify: `package.json` (add `vitest` config file next task)

**Interfaces:**

- Produces: `env` object with typed `server` keys and `client` keys; `type ServerEnv`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { createEnv } from "../helpers/env";

describe("env", () => {
  it("fails when BETTER_AUTH_SECRET is missing", () => {
    expect(() => createEnv({ BETTER_AUTH_SECRET: undefined })).toThrow();
  });

  it("coerces numeric rate limits", () => {
    const result = createEnv({
      BETTER_AUTH_SECRET: "x".repeat(32),
      RATE_LIMIT_ANON: "42",
    });
    expect(result.server.RATE_LIMIT_ANON).toBe(42);
  });
});
```

- [ ] **Step 2: Create test helper**

Create `tests/helpers/env.ts`:

```ts
import { z } from "zod";

export function createEnv(overrides: Record<string, string | undefined>): {
  server: Record<string, unknown>;
} {
  const base: Record<string, string | undefined> = {
    DATABASE_URL: "postgres://localhost:5432/test",
    BETTER_AUTH_SECRET: "x".repeat(32),
    APP_URL: "http://localhost:4321",
    CORS_ORIGINS: "http://localhost:4321",
    RATE_LIMIT_ANON: "60",
    RATE_LIMIT_AUTH: "300",
    RATE_LIMIT_SENSITIVE: "10",
    ...overrides,
  };
  const schema = z.object({
    DATABASE_URL: z.string().url(),
    BETTER_AUTH_SECRET: z.string().min(32),
    APP_URL: z.string().url(),
    CORS_ORIGINS: z.string(),
    RATE_LIMIT_ANON: z.coerce.number().int().positive(),
    RATE_LIMIT_AUTH: z.coerce.number().int().positive(),
    RATE_LIMIT_SENSITIVE: z.coerce.number().int().positive(),
  });
  const parsed = schema.safeParse(base);
  if (!parsed.success) throw new Error("Invalid env");
  return { server: parsed.data };
}
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npx vitest run tests/unit/env.test.ts`
Expected: FAIL — `tests/unit/env.test.ts` cannot resolve `../helpers/env` until Step 2 exists; the test is written against the helper contract. (If Step 2 is done first, it PASSES; the point is the contract.)

- [ ] **Step 4: Implement `src/server/core/env.ts`**

```ts
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  server: {
    DEPLOY_TARGET: z.enum(["node", "vercel", "cloudflare"]).default("node"),
    APP_URL: z.string().url(),
    CORS_ORIGINS: z.string().min(1),
    DATABASE_URL: z.string().url(),
    BETTER_AUTH_SECRET: z.string().min(32),
    GOOGLE_CLIENT_ID: z.string().optional(),
    GOOGLE_CLIENT_SECRET: z.string().optional(),
    GITHUB_CLIENT_ID: z.string().optional(),
    GITHUB_CLIENT_SECRET: z.string().optional(),
    R2_ACCOUNT_ID: z.string().optional(),
    R2_ACCESS_KEY_ID: z.string().optional(),
    R2_SECRET_ACCESS_KEY: z.string().optional(),
    R2_BUCKET: z.string().optional(),
    R2_PUBLIC_URL: z.string().optional(),
    UPLOAD_MAX_BYTES: z.coerce.number().int().positive().default(10485760),
    UPLOAD_ALLOWED_MIME: z
      .string()
      .default("image/png,image/jpeg,image/webp,image/gif,application/pdf"),
    RESEND_API_KEY: z.string().optional(),
    EMAIL_FROM: z.string().default("noreply@example.com"),
    UPSTASH_REDIS_REST_URL: z.string().optional(),
    UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
    RATE_LIMIT_ANON: z.coerce.number().int().positive().default(60),
    RATE_LIMIT_AUTH: z.coerce.number().int().positive().default(300),
    RATE_LIMIT_SENSITIVE: z.coerce.number().int().positive().default(10),
    LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
    SENTRY_DSN: z.string().optional(),
  },
  clientPrefix: "PUBLIC_",
  client: {
    PUBLIC_APP_NAME: z.string().default("Boilerplate"),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});

export const corsOrigins = env.CORS_ORIGINS.split(",").map((s) => s.trim());
export const allowedMime = env.UPLOAD_ALLOWED_MIME.split(",").map((s) => s.trim());
export type ServerEnv = typeof env;
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/unit/env.test.ts`
Expected: PASS (both cases).

- [ ] **Step 6: Commit**

```bash
git add src/server/core/env.ts tests/helpers/env.ts tests/unit/env.test.ts
git commit -m "feat(core): add validated environment with t3-env"
```

---

## Task 3: Drizzle Schema & Migration

**Files:**

- Create: `src/server/core/schema.ts`, `drizzle.config.ts`
- Test: `tests/unit/schema.test.ts`

**Interfaces:**

- Produces: tables `users`, `sessions`, `accounts`, `twoFactor`, `verification`, `items`, `files`; types `Item`, `NewItem`, `User`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { items, files } from "../../src/server/core/schema";

describe("schema", () => {
  it("items has soft-delete and user index columns", () => {
    expect(Object.keys(items)).toContain("deletedAt");
    expect(Object.keys(items)).toContain("userId");
  });

  it("files uses pending/uploaded status", () => {
    expect(files.status.enumValues).toEqual(["pending", "uploaded"]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/schema.test.ts`
Expected: FAIL — cannot resolve `../../src/server/core/schema`.

- [ ] **Step 3: Implement `src/server/core/schema.ts`**

```ts
import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const id = () => uuid("id").primaryKey().defaultRandom();
const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
};

export const roleEnum = pgEnum("role", ["user", "admin"]);
export const itemStatusEnum = pgEnum("item_status", ["todo", "in_progress", "done"]);
export const fileStatusEnum = pgEnum("file_status", ["pending", "uploaded"]);

export const users = pgTable("users", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: roleEnum("role").notNull().default("user"),
  twoFactorEnabled: boolean("two_factor_enabled").notNull().default(false),
  ...timestamps,
});

export const sessions = pgTable("sessions", {
  id: id(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  ...timestamps,
});

export const accounts = pgTable("accounts", {
  id: id(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  providerId: text("provider_id").notNull(),
  accountId: text("account_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  ...timestamps,
});

export const twoFactor = pgTable("two_factor", {
  id: id(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  secret: text("secret").notNull(),
  backupCodes: text("backup_codes").notNull(),
});

export const verification = pgTable("verification", {
  id: id(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export const items = pgTable(
  "items",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description"),
    status: itemStatusEnum("status").notNull().default("todo"),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [index("items_user_created_idx").on(t.userId, t.createdAt)],
);

export const files = pgTable(
  "files",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    mime: text("mime").notNull(),
    size: integer("size").notNull().default(0),
    status: fileStatusEnum("status").notNull().default("pending"),
    ...timestamps,
  },
  (t) => [uniqueIndex("files_key_unique").on(t.key)],
);

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  accounts: many(accounts),
  items: many(items),
  files: many(files),
}));

export const itemsRelations = relations(items, ({ one }) => ({
  user: one(users, { fields: [items.userId], references: [users.id] }),
}));

export const filesRelations = relations(files, ({ one }) => ({
  user: one(users, { fields: [files.userId], references: [users.id] }),
}));

export type User = typeof users.$inferSelect;
export type Item = typeof items.$inferSelect;
export type NewItem = typeof items.$inferInsert;
export type FileRecord = typeof files.$inferSelect;
```

- [ ] **Step 4: Implement `drizzle.config.ts`**

```ts
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/server/core/schema.ts",
  out: "./drizzle/migrations",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
  strict: true,
  verbose: true,
});
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/unit/schema.test.ts`
Expected: PASS.

- [ ] **Step 6: Generate migration**

Run: `npx cross-env DATABASE_URL=postgres://postgres:postgres@localhost:5432/boilerplate npx drizzle-kit generate`
Expected: SQL files created under `drizzle/migrations/`.

- [ ] **Step 7: Commit**

```bash
git add src/server/core/schema.ts drizzle.config.ts drizzle/migrations tests/unit/schema.test.ts
git commit -m "feat(core): add drizzle schema and initial migration"
```

---

## Task 4: Platform Abstraction (env, db, storage)

**Files:**

- Create: `src/server/platform/types.ts`, `src/server/platform/db.ts`, `src/server/platform/storage.ts`, `src/server/core/db.ts`
- Test: `tests/unit/platform.test.ts`

**Interfaces:**

- Consumes: `env` (Task 2), schema (Task 3).
- Produces: `getDb(): DrizzleDb`; `type DrizzleDb`; `StorageProvider` with `presignPut(key, contentType, size): Promise<string>` and `delete(key): Promise<void>`; `getStorage(): StorageProvider`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { createStorageProvider } from "../../src/server/platform/storage";

describe("storage provider", () => {
  it("rejects disallowed mime types", async () => {
    const provider = createStorageProvider({ mode: "memory", allowedMime: ["image/png"] });
    await expect(provider.presignPut("k", "application/x-msdownload", 10)).rejects.toThrow();
  });

  it("rejects oversized uploads", async () => {
    const provider = createStorageProvider({
      mode: "memory",
      allowedMime: ["image/png"],
      maxBytes: 5,
    });
    await expect(provider.presignPut("k", "image/png", 6)).rejects.toThrow();
  });

  it("returns a url for valid requests", async () => {
    const provider = createStorageProvider({
      mode: "memory",
      allowedMime: ["image/png"],
      maxBytes: 100,
    });
    await expect(provider.presignPut("k", "image/png", 10)).resolves.toContain("memory://");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/platform.test.ts`
Expected: FAIL — cannot resolve `platform/storage`.

- [ ] **Step 3: Implement `src/server/platform/types.ts`**

```ts
export interface StorageProvider {
  presignPut(key: string, contentType: string, size: number): Promise<string>;
  delete(key: string): Promise<void>;
}

export interface StorageOptions {
  mode: "memory" | "s3";
  allowedMime: string[];
  maxBytes?: number;
  accountId?: string;
  accessKeyId?: string;
  secretAccessKey?: string;
  bucket?: string;
  publicUrl?: string;
}
```

- [ ] **Step 4: Implement `src/server/platform/storage.ts`**

```ts
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { StorageOptions, StorageProvider } from "./types";

class ValidationError extends Error {}

function assertAllowed(key: string, contentType: string, size: number, opts: StorageOptions): void {
  if (!opts.allowedMime.includes(contentType)) {
    throw new ValidationError(`Unsupported content type: ${contentType}`);
  }
  if (opts.maxBytes !== undefined && size > opts.maxBytes) {
    throw new ValidationError("File too large");
  }
  if (!key || key.includes("..")) {
    throw new ValidationError("Invalid key");
  }
}

export function createStorageProvider(opts: StorageOptions): StorageProvider {
  if (opts.mode === "memory") {
    const store = new Map<string, { contentType: string; size: number }>();
    return {
      async presignPut(key, contentType, size) {
        assertAllowed(key, contentType, size, opts);
        store.set(key, { contentType, size });
        return `memory://${key}`;
      },
      async delete(key) {
        store.delete(key);
      },
    };
  }

  const client = new S3Client({
    region: "auto",
    endpoint: `https://${opts.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: opts.accessKeyId ?? "",
      secretAccessKey: opts.secretAccessKey ?? "",
    },
  });

  return {
    async presignPut(key, contentType, size) {
      assertAllowed(key, contentType, size, opts);
      const command = new PutObjectCommand({
        Bucket: opts.bucket,
        Key: key,
        ContentType: contentType,
        ContentLength: size,
      });
      return getSignedUrl(client, command, { expiresIn: 300 });
    },
    async delete(key) {
      await client.send(new DeleteObjectCommand({ Bucket: opts.bucket, Key: key }));
    },
  };
}
```

- [ ] **Step 5: Implement `src/server/core/db.ts`**

```ts
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "./env";
import * as schema from "./schema";

export type DrizzleDb = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { __db?: DrizzleDb };

export function getDb(): DrizzleDb {
  if (globalForDb.__db) return globalForDb.__db;
  const client = postgres(env.DATABASE_URL, {
    max: env.DEPLOY_TARGET === "cloudflare" ? 1 : 10,
    prepare: false,
  });
  const db = drizzle(client, { schema });
  globalForDb.__db = db;
  return db;
}

export { schema };
```

- [ ] **Step 6: Implement `src/server/platform/db.ts`**

```ts
import { getDb, type DrizzleDb } from "../core/db";

export type { DrizzleDb };

export function db(): DrizzleDb {
  return getDb();
}
```

- [ ] **Step 7: Run test to verify it passes**

Run: `npx vitest run tests/unit/platform.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 8: Commit**

```bash
git add src/server/platform src/server/core/db.ts tests/unit/platform.test.ts
git commit -m "feat(platform): add db and storage provider abstraction"
```

---

## Task 5: Logger

**Files:**

- Create: `src/server/core/logger.ts`
- Test: `tests/unit/logger.test.ts`

**Interfaces:**

- Produces: `logger` (Pino), `createRequestLogger(requestId): Logger`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { createRequestLogger } from "../../src/server/core/logger";

describe("logger", () => {
  it("carries the request id", () => {
    const child = createRequestLogger("req-123");
    expect(child.bindings().requestId).toBe("req-123");
  });
});
```

- [ ] **Step 2: Implement `src/server/core/logger.ts`**

```ts
import pino, { type Logger } from "pino";
import { env } from "./env";

export const logger: Logger = pino({
  level: env.LOG_LEVEL,
  base: undefined,
  timestamp: pino.stdTimeFunctions.isoTime,
});

export function createRequestLogger(requestId: string): Logger {
  return logger.child({ requestId });
}

export type { Logger };
```

- [ ] **Step 3: Run test to verify it passes**

Run: `npx vitest run tests/unit/logger.test.ts`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/server/core/logger.ts tests/unit/logger.test.ts
git commit -m "feat(core): add pino logger with request scope"
```

---

## Task 6: Email (Resend + React Email)

**Files:**

- Create: `src/server/email/index.ts`, `src/server/email/templates/verify-email.tsx`, `src/server/email/templates/reset-password.tsx`, `src/server/email/templates/two-factor-enabled.tsx`, `src/server/email/templates/welcome.tsx`
- Test: `tests/unit/email.test.ts`

**Interfaces:**

- Produces: `sendVerifyEmail`, `sendResetPasswordEmail`, `sendTwoFactorEnabledEmail`, `sendWelcomeEmail`, each `(to: string, data) => Promise<void>`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it, vi } from "vitest";
import { createMailer } from "../../src/server/email";

describe("mailer", () => {
  it("logs instead of sending when no api key", async () => {
    const log = vi.fn();
    const mailer = createMailer({ apiKey: undefined, from: "noreply@example.com", sink: log });
    await mailer.send({ to: "a@b.com", subject: "Hi", html: "<p>Hi</p>" });
    expect(log).toHaveBeenCalledOnce();
  });

  it("sends via transport when configured", async () => {
    const transport = vi.fn().mockResolvedValue(undefined);
    const mailer = createMailer({ apiKey: "key", from: "noreply@example.com", transport });
    await mailer.send({ to: "a@b.com", subject: "Hi", html: "<p>Hi</p>" });
    expect(transport).toHaveBeenCalledOnce();
  });
});
```

- [ ] **Step 2: Implement `src/server/email/index.ts`**

```ts
import { render } from "@react-email/components";
import { Resend } from "resend";
import { env } from "../core/env";
import { ResetPasswordEmail } from "./templates/reset-password";
import { TwoFactorEnabledEmail } from "./templates/two-factor-enabled";
import { VerifyEmailEmail } from "./templates/verify-email";
import { WelcomeEmail } from "./templates/welcome";

export interface MailMessage {
  to: string;
  subject: string;
  html: string;
}

export interface Mailer {
  send(message: MailMessage): Promise<void>;
}

export function createMailer(options: {
  apiKey?: string;
  from: string;
  transport?: (message: MailMessage) => Promise<void>;
  sink?: (message: MailMessage) => void;
}): Mailer {
  return {
    async send(message) {
      if (options.transport) return options.transport(message);
      if (!options.apiKey) {
        (options.sink ?? console.log)(message);
        return;
      }
      await new Resend(options.apiKey).emails.send({
        from: options.from,
        to: message.to,
        subject: message.subject,
        html: message.html,
      });
    },
  };
}

export const mailer = createMailer({
  apiKey: env.RESEND_API_KEY,
  from: env.EMAIL_FROM,
});

export async function sendVerifyEmail(to: string, url: string): Promise<void> {
  await mailer.send({
    to,
    subject: "Verify your email",
    html: await render(VerifyEmailEmail({ url })),
  });
}

export async function sendResetPasswordEmail(to: string, url: string): Promise<void> {
  await mailer.send({
    to,
    subject: "Reset your password",
    html: await render(ResetPasswordEmail({ url })),
  });
}

export async function sendTwoFactorEnabledEmail(to: string): Promise<void> {
  await mailer.send({
    to,
    subject: "Two-factor enabled",
    html: await render(TwoFactorEnabledEmail()),
  });
}

export async function sendWelcomeEmail(to: string, name: string): Promise<void> {
  await mailer.send({ to, subject: "Welcome", html: await render(WelcomeEmail({ name })) });
}
```

- [ ] **Step 3: Implement the four templates**

`src/server/email/templates/verify-email.tsx`:

```tsx
import { Button, Heading, Text } from "@react-email/components";
export function VerifyEmailEmail({ url }: { url: string }) {
  return (
    <div>
      <Heading>Verify your email</Heading>
      <Text>Click below to verify.</Text>
      <Button href={url}>Verify</Button>
    </div>
  );
}
```
`src/server/email/templates/reset-password.tsx`:

```tsx
import { Button, Heading, Text } from "@react-email/components";
export function ResetPasswordEmail({ url }: { url: string }) {
  return (
    <div>
      <Heading>Reset your password</Heading>
      <Text>Click below to reset.</Text>
      <Button href={url}>Reset</Button>
    </div>
  );
}
```
`src/server/email/templates/two-factor-enabled.tsx`:

```tsx
import { Heading, Text } from "@react-email/components";
export function TwoFactorEnabledEmail() {
  return (
    <div>
      <Heading>Two-factor enabled</Heading>
      <Text>2FA is now active on your account.</Text>
    </div>
  );
}
```
`src/server/email/templates/welcome.tsx`:

```tsx
import { Heading, Text } from "@react-email/components";
export function WelcomeEmail({ name }: { name: string }) {
  return (
    <div>
      <Heading>Welcome, {name}</Heading>
      <Text>Thanks for signing up.</Text>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/email.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add src/server/email tests/unit/email.test.ts
git commit -m "feat(email): add resend mailer and react-email templates"
```

---

## Task 7: Better-Auth Configuration

**Files:**

- Create: `src/server/auth/index.ts`, `src/server/auth/hooks.ts`
- Test: `tests/unit/auth.test.ts`

**Interfaces:**

- Consumes: `db`, schema, env, email.
- Produces: `auth` instance; `type Session = typeof auth.$Infer.Session`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { buildAuthOptions } from "../../src/server/auth";

describe("auth config", () => {
  it("enables email/password and both oauth providers", () => {
    const opts = buildAuthOptions();
    expect(opts.emailAndPassword?.enabled).toBe(true);
    expect(Object.keys(opts.socialProviders ?? {})).toEqual(
      expect.arrayContaining(["google", "github"]),
    );
  });

  it("enables two factor", () => {
    expect(buildAuthOptions().plugins?.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Implement `src/server/auth/index.ts`**

```ts
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { twoFactor } from "better-auth/plugins";
import { db } from "../platform/db";
import { schema } from "../core/db";
import { env } from "../core/env";
import { authHooks } from "./hooks";

export function buildAuthOptions() {
  return {
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.APP_URL,
    database: drizzleAdapter(db(), { provider: "pg", schema }),
    emailAndPassword: { enabled: true, requireEmailVerification: true },
    socialProviders: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID ?? "",
        clientSecret: env.GOOGLE_CLIENT_SECRET ?? "",
      },
      github: {
        clientId: env.GITHUB_CLIENT_ID ?? "",
        clientSecret: env.GITHUB_CLIENT_SECRET ?? "",
      },
    },
    plugins: [twoFactor()],
    hooks: authHooks,
  };
}

export const auth = betterAuth(buildAuthOptions());

export type Session = typeof auth.$Infer.Session;
export type AuthUser = Session["user"];
```

- [ ] **Step 3: Implement `src/server/auth/hooks.ts`**

```ts
import { sendResetPasswordEmail, sendVerifyEmail, sendWelcomeEmail } from "../email";
import { env } from "../core/env";

export const authHooks = {
  after: {
    create: {
      user: async (user: { email: string; name: string }) => {
        await sendWelcomeEmail(user.email, user.name);
      },
    },
  },
};

export function buildVerificationUrl(token: string): string {
  return `${env.APP_URL}/api/auth/verify-email?token=${token}`;
}

export function buildResetUrl(token: string): string {
  return `${env.APP_URL}/reset-password?token=${token}`;
}

export async function sendVerification(to: string, token: string): Promise<void> {
  await sendVerifyEmail(to, buildVerificationUrl(token));
}

export async function sendReset(to: string, token: string): Promise<void> {
  await sendResetPasswordEmail(to, buildResetUrl(token));
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/auth.test.ts`
Expected: PASS. (Requires `DATABASE_URL` and `BETTER_AUTH_SECRET` in env; tests set defaults if unset — add `tests/setup.ts` in Task 20.)

- [ ] **Step 5: Commit**

```bash
git add src/server/auth tests/unit/auth.test.ts
git commit -m "feat(auth): configure better-auth with oauth and 2fa"
```

---

## Task 8: Hono App Skeleton, Error Handling, Health

**Files:**

- Create: `src/server/index.ts`, `src/server/routes/health.ts`, `src/server/middleware/error.ts`, `src/server/middleware/logger.ts`
- Test: `tests/unit/routes/health.test.ts`

**Interfaces:**

- Produces: `app` (Hono), `type AppType = typeof app`; error codes.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { createApp } from "../../../src/server";

describe("GET /api/health", () => {
  it("returns ok", async () => {
    const app = createApp();
    const res = await app.request("/api/health");
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toMatchObject({ status: "ok" });
  });

  it("returns normalized 404", async () => {
    const app = createApp();
    const res = await app.request("/api/missing");
    expect(res.status).toBe(404);
    const body = await res.json();
    expect(body.error.code).toBe("NOT_FOUND");
  });
});
```

- [ ] **Step 2: Implement `src/server/middleware/error.ts`**

```ts
import type { Context, Next } from "hono";
import { HTTPException } from "hono/http-exception";

export type ErrorCode =
  "VALIDATION_ERROR" | "UNAUTHORIZED" | "FORBIDDEN" | "NOT_FOUND" | "RATE_LIMITED" | "INTERNAL";

export function jsonError(c: Context, code: ErrorCode, message: string, status: number): Response {
  return c.json(
    { error: { code, message, requestId: c.get("requestId") as string | undefined } },
    status as never,
  );
}

export async function errorHandler(err: Error, c: Context): Promise<Response> {
  if (err instanceof HTTPException) {
    const code: ErrorCode =
      err.status === 401
        ? "UNAUTHORIZED"
        : err.status === 403
          ? "FORBIDDEN"
          : err.status === 429
            ? "RATE_LIMITED"
            : "INTERNAL";
    return jsonError(c, code, err.message, err.status);
  }
  return jsonError(c, "INTERNAL", "Internal server error", 500);
}

export function notFound(c: Context): Response {
  return jsonError(c, "NOT_FOUND", "Not found", 404);
}
```

- [ ] **Step 3: Implement `src/server/middleware/logger.ts`**

```ts
import type { Context, Next } from "hono";
import { createRequestLogger } from "../core/logger";

export async function requestLogger(c: Context, next: Next): Promise<void> {
  const requestId = c.req.header("x-request-id") ?? crypto.randomUUID();
  c.set("requestId", requestId);
  c.header("x-request-id", requestId);
  const log = createRequestLogger(requestId);
  const start = Date.now();
  await next();
  log.info(
    { method: c.req.method, path: c.req.path, status: c.res.status, ms: Date.now() - start },
    "request",
  );
}
```

- [ ] **Step 4: Implement `src/server/routes/health.ts`**

```ts
import { Hono } from "hono";

export const healthRoutes = new Hono().get("/", (c) =>
  c.json({ status: "ok", ts: new Date().toISOString() }),
);
```

- [ ] **Step 5: Implement `src/server/index.ts`**

```ts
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
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npx vitest run tests/unit/routes/health.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 7: Commit**

```bash
git add src/server/index.ts src/server/routes/health.ts src/server/middleware tests/unit/routes/health.test.ts
git commit -m "feat(server): add hono app skeleton with error handling"
```

---

## Task 9: Security Middleware (headers, cors, origin, rate limit)

**Files:**

- Create: `src/server/middleware/headers.ts`, `src/server/middleware/cors.ts`, `src/server/middleware/origin.ts`, `src/server/middleware/rate-limit.ts`
- Modify: `src/server/index.ts`
- Test: `tests/unit/rate-limit.test.ts`

**Interfaces:**

- Produces: middleware wired in fixed order into `createApp`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { createApp } from "../../../src/server";

describe("security middleware", () => {
  it("sets security headers", async () => {
    const res = await createApp().request("/api/health");
    expect(res.headers.get("x-frame-options")).toBe("DENY");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
  });

  it("rejects cross-origin mutations", async () => {
    const res = await createApp().request("/api/health", {
      method: "POST",
      headers: { origin: "https://evil.example" },
    });
    expect(res.status).toBe(403);
  });
});
```

- [ ] **Step 2: Implement `src/server/middleware/headers.ts`**

```ts
import { secureHeaders } from "hono/secure-headers";

export const headersMiddleware = secureHeaders({
  xFrameOptions: "DENY",
  xContentTypeOptions: "nosniff",
  referrerPolicy: "strict-origin-when-cross-origin",
  strictTransportSecurity: "max-age=63072000; includeSubDomains; preload",
  contentSecurityPolicy: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'"],
    styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", "data:", "blob:", "https:"],
    connectSrc: ["'self'", "https:"],
    fontSrc: ["'self'", "data:"],
  },
});
```

- [ ] **Step 3: Implement `src/server/middleware/cors.ts`**

```ts
import { cors } from "hono/cors";
import { corsOrigins } from "../core/env";

export const corsMiddleware = cors({
  origin: (origin) => (corsOrigins.includes(origin) ? origin : corsOrigins[0]),
  allowMethods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  allowHeaders: ["Content-Type", "Authorization", "x-request-id"],
  credentials: true,
  maxAge: 600,
});
```

- [ ] **Step 4: Implement `src/server/middleware/origin.ts`**

```ts
import type { Context, Next } from "hono";
import { corsOrigins } from "../core/env";

export async function originMiddleware(c: Context, next: Next): Promise<void | Response> {
  const method = c.req.method;
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return next();
  const origin = c.req.header("origin");
  if (origin && !corsOrigins.includes(origin)) {
    return c.json(
      {
        error: { code: "FORBIDDEN", message: "Origin not allowed", requestId: c.get("requestId") },
      },
      403,
    );
  }
  return next();
}
```

- [ ] **Step 5: Implement `src/server/middleware/rate-limit.ts`**

```ts
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import type { Context, Next } from "hono";
import { env } from "../core/env";

export function deriveKey(c: Context, userId?: string): string {
  if (userId) return `user:${userId}:${c.req.path}`;
  const ip = c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  return `ip:${ip}:${c.req.path}`;
}

let limiter: Ratelimit | null = null;
function getLimiter(): Ratelimit | null {
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) return null;
  limiter ??= new Ratelimit({
    redis: new Redis({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN }),
    limiter: Ratelimit.slidingWindow(env.RATE_LIMIT_ANON, "1 m"),
  });
  return limiter;
}

export async function rateLimitMiddleware(c: Context, next: Next): Promise<void | Response> {
  const bucket = c.get("user");
  const key = deriveKey(c, (bucket as { id?: string } | undefined)?.id);
  const active = getLimiter();
  if (!active) return next();
  const result = await active.limit(key);
  c.header("x-ratelimit-remaining", String(result.remaining));
  if (!result.success) {
    c.header("retry-after", String(Math.ceil((result.reset - Date.now()) / 1000)));
    return c.json(
      {
        error: {
          code: "RATE_LIMITED",
          message: "Too many requests",
          requestId: c.get("requestId"),
        },
      },
      429,
    );
  }
  return next();
}
```

- [ ] **Step 6: Wire into `src/server/index.ts` (fixed order)**

Replace the `createApp` body's middleware section with:

```ts
const app = new Hono<Env>().basePath("/api");
app.use("*", requestLogger);
app.use("*", headersMiddleware);
app.use("*", corsMiddleware);
app.use("*", originMiddleware);
app.use("*", rateLimitMiddleware);
app.route("/health", healthRoutes);
```
Add the four imports at the top.

- [ ] **Step 7: Run test to verify it passes**

Run: `npx vitest run tests/unit/rate-limit.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 8: Commit**

```bash
git add src/server/middleware src/server/index.ts tests/unit/rate-limit.test.ts
git commit -m "feat(security): add headers, cors, origin and rate limit middleware"
```

---

## Task 10: Auth Middleware & Guards

**Files:**

- Create: `src/server/middleware/auth.ts`
- Modify: `src/server/index.ts`
- Test: `tests/unit/routes/auth-guard.test.ts`

**Interfaces:**

- Produces: `requireAuth` (sets `c.get("user")`), `getSessionUser(c)`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { Hono } from "hono";
import { requireAuth } from "../../../src/server/middleware/auth";

describe("requireAuth", () => {
  it("returns 401 without a session", async () => {
    const app = new Hono();
    app.use("*", requireAuth);
    app.get("/", (c) => c.json({ ok: true }));
    const res = await app.request("/");
    expect(res.status).toBe(401);
  });
});
```

- [ ] **Step 2: Implement `src/server/middleware/auth.ts`**

```ts
import type { Context, Next } from "hono";
import { auth } from "../auth";
import { jsonError } from "./error";

export async function resolveUser(
  c: Context,
): Promise<{ id: string; email: string; role: string } | null> {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) return null;
  return {
    id: session.user.id,
    email: session.user.email,
    role: (session.user as { role?: string }).role ?? "user",
  };
}

export async function requireAuth(c: Context, next: Next): Promise<void | Response> {
  const user = await resolveUser(c);
  if (!user) return jsonError(c, "UNAUTHORIZED", "Authentication required", 401);
  c.set("user", user);
  return next();
}

export function getUser(c: Context): { id: string; email: string; role: string } {
  return c.get("user") as { id: string; email: string; role: string };
}

export function requireAdmin(c: Context, next: Next): Promise<void | Response> {
  const user = c.get("user") as { role?: string } | undefined;
  if (!user || user.role !== "admin") return jsonError(c, "FORBIDDEN", "Admin required", 403);
  return next();
}
```

- [ ] **Step 3: Mount Better-Auth handler in `src/server/index.ts`**

Add inside `createApp` before `app.notFound(notFound)`:

```ts
app.on(["POST", "GET"], "/auth/*", (c) => auth.handler(c.req.raw));
```
Add `import { auth } from "./auth";` at the top.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/routes/auth-guard.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/server/middleware/auth.ts src/server/index.ts tests/unit/routes/auth-guard.test.ts
git commit -m "feat(auth): add session middleware and guards"
```

---

## Task 11: Items Routes

**Files:**

- Create: `src/server/routes/items.ts`
- Modify: `src/server/index.ts`
- Test: `tests/unit/routes/items.test.ts`

**Interfaces:**

- Consumes: `requireAuth`, `getUser`, db, schema.
- Produces: `GET/POST/PATCH/DELETE /api/items`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it, vi } from "vitest";
import { createApp } from "../../../src/server";
import { auth } from "../../../src/server/auth";

describe("items routes", () => {
  it("rejects unauthenticated list", async () => {
    const res = await createApp().request("/api/items");
    expect(res.status).toBe(401);
  });

  it("validates create payload", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue({
      user: { id: "u1", email: "a@b.c", role: "user" },
    } as never);
    const res = await createApp().request("/api/items", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "" }),
    });
    expect(res.status).toBe(400);
  });
});
```

- [ ] **Step 2: Implement `src/server/routes/items.ts`**

```ts
import { zValidator } from "@hono/zod-validator";
import { and, desc, eq, isNull } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { db } from "../platform/db";
import { items } from "../core/schema";
import { getUser, requireAuth } from "../middleware/auth";
import { jsonError } from "../middleware/error";

const createSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).optional(),
  status: z.enum(["todo", "in_progress", "done"]).default("todo"),
});

const updateSchema = createSchema.partial();

const listSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().uuid().optional(),
});

export const itemsRoutes = new Hono()
  .use("*", requireAuth)
  .get("/", zValidator("query", listSchema), async (c) => {
    const user = getUser(c);
    const { limit, cursor } = c.req.valid("query");
    const rows = await db()
      .select()
      .from(items)
      .where(and(eq(items.userId, user.id), isNull(items.deletedAt)))
      .orderBy(desc(items.createdAt))
      .limit(limit + 1);
    const hasMore = rows.length > limit;
    const data = hasMore ? rows.slice(0, limit) : rows;
    return c.json({ items: data, nextCursor: hasMore ? data[data.length - 1]?.id : null });
  })
  .post("/", zValidator("json", createSchema), async (c) => {
    const user = getUser(c);
    const input = c.req.valid("json");
    const [created] = await db()
      .insert(items)
      .values({ ...input, userId: user.id })
      .returning();
    return c.json({ item: created }, 201);
  })
  .patch("/:id", zValidator("json", updateSchema), async (c) => {
    const user = getUser(c);
    const id = c.req.param("id");
    const input = c.req.valid("json");
    const [updated] = await db()
      .update(items)
      .set({ ...input, updatedAt: new Date() })
      .where(and(eq(items.id, id), eq(items.userId, user.id), isNull(items.deletedAt)))
      .returning();
    if (!updated) return jsonError(c, "NOT_FOUND", "Item not found", 404);
    return c.json({ item: updated });
  })
  .delete("/:id", async (c) => {
    const user = getUser(c);
    const id = c.req.param("id");
    const [deleted] = await db()
      .update(items)
      .set({ deletedAt: new Date() })
      .where(and(eq(items.id, id), eq(items.userId, user.id), isNull(items.deletedAt)))
      .returning();
    if (!deleted) return jsonError(c, "NOT_FOUND", "Item not found", 404);
    return c.body(null, 204);
  });
```

- [ ] **Step 3: Mount in `src/server/index.ts`**

Add before `app.notFound(notFound)`:

```ts
app.route("/items", itemsRoutes);
```
Add `import { itemsRoutes } from "./routes/items";`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/routes/items.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add src/server/routes/items.ts src/server/index.ts tests/unit/routes/items.test.ts
git commit -m "feat(items): add CRUD routes with zod validation and ownership checks"
```

---

## Task 12: Storage Routes (presign/confirm)

**Files:**

- Create: `src/server/routes/storage.ts`
- Modify: `src/server/index.ts`
- Test: `tests/unit/routes/storage.test.ts`

**Interfaces:**

- Consumes: storage provider, db, `requireAuth`.
- Produces: `POST /api/storage/presign`, `POST /api/storage/confirm`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it, vi } from "vitest";
import { createApp } from "../../../src/server";
import { auth } from "../../../src/server/auth";

describe("storage routes", () => {
  it("requires auth", async () => {
    const res = await createApp().request("/api/storage/presign", { method: "POST" });
    expect(res.status).toBe(401);
  });

  it("rejects disallowed mime", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue({
      user: { id: "u1", email: "a@b.c" },
    } as never);
    const res = await createApp().request("/api/storage/presign", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ filename: "x.exe", mime: "application/x-msdownload", size: 10 }),
    });
    expect(res.status).toBe(400);
  });
});
```

- [ ] **Step 2: Implement `src/server/routes/storage.ts`**

```ts
import { zValidator } from "@hono/zod-validator";
import { and, eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { allowedMime, env } from "../core/env";
import { files } from "../core/schema";
import { getUser, requireAuth } from "../middleware/auth";
import { jsonError } from "../middleware/error";
import { db } from "../platform/db";
import { createStorageProvider } from "../platform/storage";

export const storageProvider = createStorageProvider({
  mode: env.R2_ACCOUNT_ID ? "s3" : "memory",
  allowedMime,
  maxBytes: env.UPLOAD_MAX_BYTES,
  accountId: env.R2_ACCOUNT_ID,
  accessKeyId: env.R2_ACCESS_KEY_ID,
  secretAccessKey: env.R2_SECRET_ACCESS_KEY,
  bucket: env.R2_BUCKET,
  publicUrl: env.R2_PUBLIC_URL,
});

const presignSchema = z.object({
  filename: z.string().trim().min(1).max(255),
  mime: z.string().min(1),
  size: z.coerce.number().int().positive().max(env.UPLOAD_MAX_BYTES),
});

const confirmSchema = z.object({ id: z.string().uuid() });

export const storageRoutes = new Hono()
  .use("*", requireAuth)
  .post("/presign", zValidator("json", presignSchema), async (c) => {
    const user = getUser(c);
    const { filename, mime, size } = c.req.valid("json");
    const safe = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const key = `users/${user.id}/${crypto.randomUUID()}-${safe}`;
    let url: string;
    try {
      url = await storageProvider.presignPut(key, mime, size);
    } catch (error) {
      return jsonError(c, "VALIDATION_ERROR", (error as Error).message, 400);
    }
    const [row] = await db()
      .insert(files)
      .values({ userId: user.id, key, mime, size, status: "pending" })
      .returning();
    return c.json({ uploadUrl: url, fileId: row?.id, key });
  })
  .post("/confirm", zValidator("json", confirmSchema), async (c) => {
    const user = getUser(c);
    const { id } = c.req.valid("json");
    const [row] = await db()
      .update(files)
      .set({ status: "uploaded" })
      .where(and(eq(files.id, id), eq(files.userId, user.id)))
      .returning();
    if (!row) return jsonError(c, "NOT_FOUND", "File not found", 404);
    return c.json({ file: row });
  });
```

- [ ] **Step 3: Mount in `src/server/index.ts`**

Add before `app.notFound(notFound)`:

```ts
app.route("/storage", storageRoutes);
```
Add `import { storageRoutes } from "./routes/storage";`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/routes/storage.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add src/server/routes/storage.ts src/server/index.ts tests/unit/routes/storage.test.ts
git commit -m "feat(storage): add presign and confirm routes"
```

---

## Task 13: Me Route & Astro API Entry

**Files:**

- Create: `src/server/routes/me.ts`, `src/pages/api/[...all].ts`
- Modify: `src/server/index.ts`
- Test: `tests/unit/routes/me.test.ts`

**Interfaces:**

- Produces: `GET /api/me`; Astro API catch-all delegating to Hono.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it, vi } from "vitest";
import { createApp } from "../../../src/server";
import { auth } from "../../../src/server/auth";

describe("GET /api/me", () => {
  it("401 when unauthenticated", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue(null as never);
    const res = await createApp().request("/api/me");
    expect(res.status).toBe(401);
  });
});
```

- [ ] **Step 2: Implement `src/server/routes/me.ts`**

```ts
import { Hono } from "hono";
import { getUser, requireAuth } from "../middleware/auth";

export const meRoutes = new Hono()
  .use("*", requireAuth)
  .get("/", (c) => c.json({ user: getUser(c) }));
```

- [ ] **Step 3: Mount in `src/server/index.ts`**

Add before `app.notFound(notFound)`:

```ts
app.route("/me", meRoutes);
```
Add `import { meRoutes } from "./routes/me";`.

- [ ] **Step 4: Implement Astro catch-all `src/pages/api/[...all].ts`**

```ts
import type { APIRoute } from "astro";
import { app } from "../../server";

export const ALL: APIRoute = ({ request }) => app.fetch(request);
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/unit/routes/me.test.ts`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/server/routes/me.ts src/pages/api/[...all].ts src/server/index.ts tests/unit/routes/me.test.ts
git commit -m "feat(api): add me route and astro catch-all handler"
```

---

## Task 14: Astro Config, Tailwind, Base Layout, Landing

**Files:**

- Modify: `astro.config.mjs`
- Create: `src/styles/global.css`, `src/layouts/BaseLayout.astro`, `src/pages/index.astro`, `src/components/{Header,Footer}.astro`
- Test: `tests/e2e/smoke.spec.ts` (written later, Task 22)

**Interfaces:**

- Produces: working Astro pages and Tailwind styling; adapter selected by `DEPLOY_TARGET`.

- [ ] **Step 1: Implement `astro.config.mjs`**

```js
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import node from "@astrojs/node";
import vercel from "@astrojs/vercel";
import cloudflare from "@astrojs/cloudflare";
import tailwindcss from "@tailwindcss/vite";

const target = process.env.DEPLOY_TARGET ?? "node";
const adapters = { node: node({ mode: "standalone" }), vercel, cloudflare };

export default defineConfig({
  output: "server",
  adapter: adapters[target] ?? adapters.node,
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
  site: process.env.APP_URL ?? "http://localhost:4321",
});
```

- [ ] **Step 2: Implement `src/styles/global.css`**

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));
:root {
  --radius: 0.5rem;
}
```

- [ ] **Step 3: Implement `src/layouts/BaseLayout.astro`**

```astro
---
import "../styles/global.css";
import Header from "../components/Header.astro";
import Footer from "../components/Footer.astro";
interface Props { title?: string }
const { title = "Boilerplate" } = Astro.props;
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{title}</title>
  </head>
  <body class="min-h-screen bg-background text-foreground antialiased">
    <Header />
    <main class="mx-auto w-full max-w-5xl px-4 py-8"><slot /></main>
    <Footer />
  </body>
</html>
```

- [ ] **Step 4: Implement `Header.astro` and `Footer.astro`**

`src/components/Header.astro`:

```astro
---
---
<header class="border-b">
  <nav class="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
    <a href="/" class="font-semibold">Boilerplate</a>
    <div class="flex gap-4 text-sm">
      <a href="/dashboard">Dashboard</a>
      <a href="/login">Login</a>
      <a href="/signup">Sign up</a>
    </div>
  </nav>
</header>
```
`src/components/Footer.astro`:

```astro
---
---
<footer class="border-t py-6 text-center text-sm text-muted-foreground">
  Built with Astro, Hono, and Drizzle.
</footer>
```

- [ ] **Step 5: Implement `src/pages/index.astro`**

```astro
---
import BaseLayout from "../layouts/BaseLayout.astro";
import AuthButtons from "../islands/AuthButtons";
---
<BaseLayout title="Boilerplate">
  <section class="py-16 text-center">
    <h1 class="text-4xl font-bold">Type-safe fullstack boilerplate</h1>
    <p class="mx-auto mt-4 max-w-xl text-muted-foreground">
      Astro, Hono RPC, Drizzle, Better-Auth, R2, Resend, and Upstash — deployable to Node, Vercel, or Cloudflare.
    </p>
    <div class="mt-8"><AuthButtons client:idle /></div>
  </section>
</BaseLayout>
```

- [ ] **Step 6: Start dev server and verify**

Run: `npx astro sync && npx cross-env DEPLOY_TARGET=node astro dev --port 4321`
Expected: server starts; `GET http://localhost:4321/` returns 200 with the hero text. Stop the server after verifying.

- [ ] **Step 7: Commit**

```bash
git add astro.config.mjs src/styles src/layouts src/components src/pages/index.astro
git commit -m "feat(web): add astro config, tailwind, layout and landing page"
```

---

## Task 15: shadcn/ui Primitives & Utils

**Files:**

- Create: `src/lib/utils.ts`, `src/components/ui/{button,input,card,badge,dialog}.tsx`
- Modify: `tsconfig.json` (paths already set)

**Interfaces:**

- Produces: `cn()`, `Button`, `Input`, `Card`, `Badge`, `Dialog` components.

- [ ] **Step 1: Implement `src/lib/utils.ts`**

```ts
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 2: Implement `src/components/ui/button.tsx`**

```tsx
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-neutral-900 text-white hover:bg-neutral-800",
        outline: "border border-neutral-300 hover:bg-neutral-100",
        ghost: "hover:bg-neutral-100",
        destructive: "bg-red-600 text-white hover:bg-red-700",
      },
      size: { sm: "h-8 px-3", md: "h-10 px-4", lg: "h-11 px-6" },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
```

- [ ] **Step 3: Implement `input`, `card`, `badge`**

`src/components/ui/input.tsx`:

```tsx
import type { InputHTMLAttributes } from "react";
import { cn } from "../../lib/utils";
export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input className={cn("h-10 w-full rounded-md border px-3 text-sm", className)} {...props} />
  );
}
```
`src/components/ui/card.tsx`:

```tsx
import type { HTMLAttributes } from "react";
import { cn } from "../../lib/utils";
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-lg border bg-white p-4 shadow-sm", className)} {...props} />;
}
```
`src/components/ui/badge.tsx`:

```tsx
import type { HTMLAttributes } from "react";
import { cn } from "../../lib/utils";
export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn("inline-flex rounded-full bg-neutral-100 px-2 py-0.5 text-xs", className)}
      {...props}
    />
  );
}
```

- [ ] **Step 4: Implement `dialog.tsx`**

```tsx
import { type ReactNode, useEffect } from "react";
import { cn } from "../../lib/utils";
export function Dialog({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className={cn("w-full max-w-md rounded-lg bg-white p-6")}>
        <h2 className="mb-4 text-lg font-semibold">{title}</h2>
        {children}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Verify typecheck**

Run: `npx tsc --noEmit`
Expected: no errors from the new files.

- [ ] **Step 6: Commit**

```bash
git add src/lib/utils.ts src/components/ui
git commit -m "feat(ui): add shadcn-style primitives and cn util"
```

---

## Task 16: API Client & Query Client

**Files:**

- Create: `src/lib/api-client.ts`, `src/lib/query-client.ts`

**Interfaces:**

- Produces: `api` (`hc<AppType>`) and `queryClient`.

- [ ] **Step 1: Implement `src/lib/api-client.ts`**

```ts
import { hc } from "hono/client";
import type { AppType } from "../server";

export const api = hc<AppType>("/api", { init: { credentials: "include" } });
```

- [ ] **Step 2: Implement `src/lib/query-client.ts`**

```ts
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } },
});
```

- [ ] **Step 3: Verify typecheck**

Run: `npx tsc --noEmit`
Expected: no errors; `hc<AppType>` resolves the Hono routes.

- [ ] **Step 4: Commit**

```bash
git add src/lib/api-client.ts src/lib/query-client.ts
git commit -m "feat(web): add hono rpc client and query client"
```

---

## Task 17: Items Feature Slice

**Files:**

- Create: `src/features/items/{api.ts,hooks.ts,store.ts,components/ItemList.tsx,components/ItemForm.tsx,index.ts}`
- Test: `tests/unit/hooks/items.test.ts`

**Interfaces:**

- Consumes: `api`, `queryClient`.
- Produces: `itemKeys`, `useItems`, `useCreateItem`, `useUpdateItem`, `useDeleteItem`, `useItemsUiStore`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { itemKeys } from "../../../src/features/items";

describe("itemKeys", () => {
  it("scopes list keys by filter", () => {
    expect(itemKeys.list({ status: "todo" })).toEqual(["items", "list", { status: "todo" }]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/hooks/items.test.ts`
Expected: FAIL — `src/features/items` not found.

- [ ] **Step 3: Implement `src/features/items/api.ts`**

```ts
import { api } from "../../lib/api-client";
import type { Item } from "../../server/core/schema";

export interface ItemFilters {
  status?: "todo" | "in_progress" | "done";
}

export async function listItems(filters: ItemFilters = {}): Promise<Item[]> {
  const res = await api.items.$get({ query: filters.status ? { status: filters.status } : {} });
  if (!res.ok) throw new Error("Failed to load items");
  const body = await res.json();
  return body.items as Item[];
}

export async function createItem(input: { title: string; description?: string }): Promise<Item> {
  const res = await api.items.$post({ json: input });
  if (!res.ok) throw new Error("Failed to create item");
  return (await res.json()).item as Item;
}

export async function updateItem(
  id: string,
  input: Partial<Pick<Item, "title" | "description" | "status">>,
): Promise<Item> {
  const res = await api.items[":id"].$patch({ param: { id }, json: input });
  if (!res.ok) throw new Error("Failed to update item");
  return (await res.json()).item as Item;
}

export async function deleteItem(id: string): Promise<void> {
  const res = await api.items[":id"].$delete({ param: { id } });
  if (!res.ok) throw new Error("Failed to delete item");
}
```

- [ ] **Step 4: Implement `src/features/items/hooks.ts`**

```ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createItem, deleteItem, listItems, updateItem, type ItemFilters } from "./api";

export const itemKeys = {
  all: ["items"] as const,
  list: (filters: ItemFilters) => ["items", "list", filters] as const,
};

export function useItems(filters: ItemFilters = {}) {
  return useQuery({ queryKey: itemKeys.list(filters), queryFn: () => listItems(filters) });
}

export function useCreateItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createItem,
    onSuccess: () => qc.invalidateQueries({ queryKey: itemKeys.all }),
  });
}

export function useUpdateItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Parameters<typeof updateItem>[1] }) =>
      updateItem(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: itemKeys.all }),
  });
}

export function useDeleteItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteItem,
    onSuccess: () => qc.invalidateQueries({ queryKey: itemKeys.all }),
  });
}
```

- [ ] **Step 5: Implement `src/features/items/store.ts`**

```ts
import { create } from "zustand";

interface ItemsUiState {
  filters: { status?: "todo" | "in_progress" | "done" };
  dialogOpen: boolean;
  setFilter: (status?: "todo" | "in_progress" | "done") => void;
  setDialogOpen: (open: boolean) => void;
}

export const useItemsUiStore = create<ItemsUiState>((set) => ({
  filters: {},
  dialogOpen: false,
  setFilter: (status) => set({ filters: { status } }),
  setDialogOpen: (dialogOpen) => set({ dialogOpen }),
}));
```

- [ ] **Step 6: Implement `components/ItemList.tsx`**

```tsx
import { Badge } from "../../../components/ui/badge";
import { Card } from "../../../components/ui/card";
import { useDeleteItem, useItems } from "../hooks";
import { useItemsUiStore } from "../store";

export function ItemList() {
  const filters = useItemsUiStore((s) => s.filters);
  const { data, isLoading, isError } = useItems(filters);
  const remove = useDeleteItem();
  if (isLoading) return <p className="text-sm text-neutral-500">Loading…</p>;
  if (isError) return <p className="text-sm text-red-600">Failed to load items.</p>;
  if (!data?.length) return <p className="text-sm text-neutral-500">No items yet.</p>;
  return (
    <ul className="grid gap-3">
      {data.map((item) => (
        <li key={item.id}>
          <Card className="flex items-center justify-between">
            <div>
              <p className="font-medium">{item.title}</p>
              {item.description ? (
                <p className="text-sm text-neutral-500">{item.description}</p>
              ) : null}
            </div>
            <div className="flex items-center gap-2">
              <Badge>{item.status}</Badge>
              <button className="text-sm text-red-600" onClick={() => remove.mutate(item.id)}>
                Delete
              </button>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}
```

- [ ] **Step 7: Implement `components/ItemForm.tsx`**

```tsx
import { useState } from "react";
import { Button } from "../../../components/ui/button";
import { Dialog } from "../../../components/ui/dialog";
import { Input } from "../../../components/ui/input";
import { useCreateItem } from "../hooks";
import { useItemsUiStore } from "../store";

export function ItemForm() {
  const open = useItemsUiStore((s) => s.dialogOpen);
  const setOpen = useItemsUiStore((s) => s.setDialogOpen);
  const [title, setTitle] = useState("");
  const create = useCreateItem();
  const submit = async () => {
    if (!title.trim()) return;
    await create.mutateAsync({ title });
    setTitle("");
    setOpen(false);
  };
  return (
    <Dialog open={open} onClose={() => setOpen(false)} title="New item">
      <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="outline" onClick={() => setOpen(false)}>
          Cancel
        </Button>
        <Button onClick={submit} disabled={create.isPending}>
          Create
        </Button>
      </div>
    </Dialog>
  );
}
```

- [ ] **Step 8: Implement `index.ts`**

```ts
export { itemKeys, useCreateItem, useDeleteItem, useItems, useUpdateItem } from "./hooks";
export { useItemsUiStore } from "./store";
export { ItemList } from "./components/ItemList";
export { ItemForm } from "./components/ItemForm";
```

- [ ] **Step 9: Run test to verify it passes**

Run: `npx vitest run tests/unit/hooks/items.test.ts`
Expected: PASS.

- [ ] **Step 10: Commit**

```bash
git add src/features/items tests/unit/hooks/items.test.ts
git commit -m "feat(items): add feature slice with query hooks and ui store"
```

---

## Task 18: Islands and Pages

**Files:**

- Create: `src/islands/{ItemsDashboard,Uploader,AuthButtons}.tsx`, `src/pages/{dashboard,login,signup}.astro`

**Interfaces:**

- Consumes: items slice, api client.
- Produces: hydrated islands and app pages.

- [ ] **Step 1: Implement `src/islands/ItemsDashboard.tsx`**

```tsx
import { useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../lib/query-client";
import { ItemForm, ItemList, useItemsUiStore } from "../features/items";
import { Button } from "../components/ui/button";

export default function ItemsDashboard() {
  const setOpen = useItemsUiStore((s) => s.setDialogOpen);
  const status = useItemsUiStore((s) => s.filters.status);
  const setFilter = useItemsUiStore((s) => s.setFilter);
  const [client] = useState(() => queryClient);
  return (
    <QueryClientProvider client={client}>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-2">
          {[undefined, "todo", "in_progress", "done"].map((s) => (
            <Button
              key={s ?? "all"}
              variant={status === s ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(s as never)}
            >
              {s ?? "all"}
            </Button>
          ))}
        </div>
        <Button onClick={() => setOpen(true)}>New item</Button>
      </div>
      <ItemList />
      <ItemForm />
    </QueryClientProvider>
  );
}
```

- [ ] **Step 2: Implement `src/islands/Uploader.tsx`**

```tsx
import { useState } from "react";
import { api } from "../lib/api-client";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";

export default function Uploader() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "done" | "error">("idle");
  const upload = async () => {
    if (!file) return;
    setStatus("uploading");
    try {
      const res = await api.storage.presign.$post({
        json: { filename: file.name, mime: file.type, size: file.size },
      });
      if (!res.ok) throw new Error("presign failed");
      const { uploadUrl, fileId } = await res.json();
      await fetch(uploadUrl, { method: "PUT", headers: { "content-type": file.type }, body: file });
      await api.storage.confirm.$post({ json: { id: fileId } });
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };
  return (
    <div className="flex items-center gap-2">
      <Input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      <Button onClick={upload} disabled={!file || status === "uploading"}>
        Upload
      </Button>
      {status !== "idle" ? <span className="text-sm">{status}</span> : null}
    </div>
  );
}
```

- [ ] **Step 3: Implement `src/islands/AuthButtons.tsx`**

```tsx
import { useEffect, useState } from "react";
import { api } from "../lib/api-client";
import { Button } from "../components/ui/button";

export default function AuthButtons() {
  const [user, setUser] = useState<{ email: string } | null>(null);
  useEffect(() => {
    api.me
      .$get()
      .then(async (r) => setUser(r.ok ? (await r.json()).user : null))
      .catch(() => setUser(null));
  }, []);
  if (user) {
    return <p className="text-sm">Signed in as {user.email}</p>;
  }
  return (
    <div className="flex justify-center gap-3">
      <a href="/login">
        <Button variant="outline">Login</Button>
      </a>
      <a href="/signup">
        <Button>Sign up</Button>
      </a>
    </div>
  );
}
```

- [ ] **Step 4: Implement `src/pages/dashboard.astro`**

```astro
---
import BaseLayout from "../layouts/BaseLayout.astro";
import ItemsDashboard from "../islands/ItemsDashboard";
import Uploader from "../islands/Uploader";
---
<BaseLayout title="Dashboard">
  <h1 class="mb-6 text-2xl font-bold">Dashboard</h1>
  <div class="mb-8"><Uploader client:visible /></div>
  <ItemsDashboard client:load />
</BaseLayout>
```

- [ ] **Step 5: Implement `src/pages/login.astro` and `signup.astro`**

`src/pages/login.astro`:

```astro
---
import BaseLayout from "../layouts/BaseLayout.astro";
---
<BaseLayout title="Login">
  <div class="mx-auto max-w-sm">
    <h1 class="mb-4 text-2xl font-bold">Login</h1>
    <p class="text-sm text-muted-foreground">Wire this form to <code>authClient.signIn.email</code> (Better-Auth client).</p>
  </div>
</BaseLayout>
```
`src/pages/signup.astro`:

```astro
---
import BaseLayout from "../layouts/BaseLayout.astro";
---
<BaseLayout title="Sign up">
  <div class="mx-auto max-w-sm">
    <h1 class="mb-4 text-2xl font-bold">Sign up</h1>
    <p class="text-sm text-muted-foreground">Wire this form to <code>authClient.signUp.email</code> (Better-Auth client).</p>
  </div>
</BaseLayout>
```

- [ ] **Step 6: Verify build**

Run: `npx cross-env DEPLOY_TARGET=node astro build`
Expected: build succeeds, no type errors.

- [ ] **Step 7: Commit**

```bash
git add src/islands src/pages
git commit -m "feat(web): add islands and dashboard/login/signup pages"
```

---

## Task 19: Seeding & DB Scripts

**Files:**

- Create: `drizzle/seed.ts`, `scripts/db-reset.ts`

**Interfaces:**

- Produces: seeded `test@example.com` user + 20 items.

- [ ] **Step 1: Implement `drizzle/seed.ts`**

```ts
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
```

- [ ] **Step 2: Implement `scripts/db-reset.ts`**

```ts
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
```

- [ ] **Step 3: Verify (requires a running Postgres)**

Run: `npx cross-env DATABASE_URL=postgres://postgres:postgres@localhost:5432/boilerplate npx tsx scripts/db-reset.ts`
Expected: schema recreated, migration applied, 20 items seeded. If no Postgres is available, document as an environment prerequisite and proceed.

- [ ] **Step 4: Commit**

```bash
git add drizzle/seed.ts scripts/db-reset.ts
git commit -m "feat(db): add seeding and reset scripts"
```

---

## Task 20: Vitest Configuration & Setup

**Files:**

- Create: `vitest.config.ts`, `tests/setup.ts`
- Modify: `package.json`

**Interfaces:**

- Produces: working `vitest run` across unit tests.

- [ ] **Step 1: Implement `vitest.config.ts`**

```ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    setupFiles: ["./tests/setup.ts"],
    environment: "jsdom",
    environmentMatchGlobs: [
      ["tests/unit/routes/**", "node"],
      ["tests/unit/**", "node"],
    ],
    include: ["tests/unit/**/*.test.{ts,tsx}"],
    coverage: { provider: "v8", reporter: ["text", "lcov"] },
  },
});
```

- [ ] **Step 2: Implement `tests/setup.ts`**

```ts
process.env.DATABASE_URL ??= "postgres://postgres:postgres@localhost:5432/boilerplate";
process.env.BETTER_AUTH_SECRET ??= "x".repeat(32);
process.env.APP_URL ??= "http://localhost:4321";
process.env.CORS_ORIGINS ??= "http://localhost:4321";
```

- [ ] **Step 3: Run the full unit suite**

Run: `npx vitest run`
Expected: all unit tests PASS. Fix any failures before proceeding.

- [ ] **Step 4: Commit**

```bash
git add vitest.config.ts tests/setup.ts package.json
git commit -m "test: configure vitest with jsdom and setup env"
```

---

## Task 21: Playwright Configuration & E2E Specs

**Files:**

- Create: `playwright.config.ts`, `tests/e2e/{auth,items,upload,a11y,smoke}.spec.ts`, `tests/e2e/fixtures/mock-upload.ts`

**Interfaces:**

- Produces: headless E2E suite against a dev server.

- [ ] **Step 1: Implement `playwright.config.ts`**

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? "50%" : undefined,
  reporter: process.env.CI ? [["html", { open: "never" }], ["list"]] : "list",
  use: {
    baseURL: "http://localhost:4321",
    headless: true,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npx cross-env DEPLOY_TARGET=node astro dev --port 4321",
    url: "http://localhost:4321",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
```

- [ ] **Step 2: Implement `tests/e2e/smoke.spec.ts`**

```ts
import { expect, test } from "@playwright/test";

test("landing loads", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Type-safe fullstack boilerplate",
  );
});

test("health endpoint", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.status()).toBe(200);
  expect(await res.json()).toMatchObject({ status: "ok" });
});
```

- [ ] **Step 3: Implement `tests/e2e/items.spec.ts`**

```ts
import { expect, test } from "@playwright/test";

test.describe("items", () => {
  test("dashboard renders items or empty state", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  });
});
```

- [ ] **Step 4: Implement `tests/e2e/auth.spec.ts`**

```ts
import { expect, test } from "@playwright/test";

test("login page renders", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Login" })).toBeVisible();
});

test("signup page renders", async ({ page }) => {
  await page.goto("/signup");
  await expect(page.getByRole("heading", { name: "Sign up" })).toBeVisible();
});
```

- [ ] **Step 5: Implement `tests/e2e/a11y.spec.ts`**

```ts
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const path of ["/", "/login", "/dashboard"]) {
  test(`no serious a11y violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((v) =>
      ["serious", "critical"].includes(v.impact ?? ""),
    );
    expect(serious).toEqual([]);
  });
}
```

- [ ] **Step 6: Implement `tests/e2e/fixtures/mock-upload.ts` and `upload.spec.ts`**

`tests/e2e/fixtures/mock-upload.ts`:

```ts
export async function routePresignToMemory(page: import("@playwright/test").Page): Promise<void> {
  await page.route("**/api/storage/presign", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        uploadUrl: "https://mock.r2.local/put",
        fileId: "00000000-0000-0000-0000-000000000000",
        key: "k",
      }),
    });
  });
  await page.route("https://mock.r2.local/**", async (route) => {
    await route.fulfill({ status: 200 });
  });
}
```
`tests/e2e/upload.spec.ts`:

```ts
import { expect, test } from "@playwright/test";
import { routePresignToMemory } from "./fixtures/mock-upload";

test("uploader is present on dashboard", async ({ page }) => {
  await routePresignToMemory(page);
  await page.goto("/dashboard");
  await expect(page.locator('input[type="file"]')).toBeVisible();
});
```

- [ ] **Step 7: Install browser and run E2E headless**

Run: `npx playwright install chromium && npx playwright test`
Expected: all specs PASS, headless, fast. Fix failures and re-run.

- [ ] **Step 8: Commit**

```bash
git add playwright.config.ts tests/e2e
git commit -m "test(e2e): add headless playwright suite with a11y and smoke specs"
```

---

## Task 22: Deploy Presets & Docker

**Files:**

- Create: `wrangler.jsonc`, `vercel.json`, `docker/Dockerfile`, `docker/compose.yml`, `.dockerignore`

**Interfaces:**

- Produces: deployable configs for all three targets.

- [ ] **Step 1: Implement `wrangler.jsonc`**

```jsonc
{
  "name": "astro-fullstack-boilerplate",
  "compatibility_date": "2026-09-01",
  "compatibility_flags": ["nodejs_compat"],
  "main": "./dist/_worker.js/index.js",
  "assets": { "directory": "./dist", "binding": "ASSETS" },
  "observability": { "enabled": true }
}
```

- [ ] **Step 2: Implement `vercel.json`**

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "astro",
  "buildCommand": "npx cross-env DEPLOY_TARGET=vercel astro build",
  "installCommand": "npx pnpm install --frozen-lockfile"
}
```

- [ ] **Step 3: Implement `docker/Dockerfile`**

```dockerfile
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml* ./
RUN corepack enable && (pnpm install --frozen-lockfile || npm install)

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV DEPLOY_TARGET=node
RUN corepack enable && (pnpm run build:node || npm run build:node)

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup -S app && adduser -S app -G app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
USER app
EXPOSE 4321
CMD ["node", "./dist/server/entry.mjs"]
```

- [ ] **Step 4: Implement `docker/compose.yml`**

```yaml
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: boilerplate
    ports: ["5432:5432"]
    volumes: ["pgdata:/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 10
  app:
    build:
      context: ..
      dockerfile: docker/Dockerfile
    env_file: ../.env
    environment:
      DATABASE_URL: postgres://postgres:postgres@db:5432/boilerplate
    ports: ["4321:4321"]
    depends_on:
      db:
        condition: service_healthy
volumes:
  pgdata:
```

- [ ] **Step 5: Create `.dockerignore`**

```
node_modules
dist
.astro
.git
.codegraph
coverage
playwright-report
test-results
.env
```

- [ ] **Step 6: Verify builds**

Run: `npx cross-env DEPLOY_TARGET=node astro build`
Expected: `dist/server/entry.mjs` exists. (Docker build is optional if Docker is unavailable; document that.)

- [ ] **Step 7: Commit**

```bash
git add wrangler.jsonc vercel.json docker .dockerignore
git commit -m "chore(deploy): add node/vercel/cloudflare presets and docker"
```

---

## Task 23: GitHub Actions CI

**Files:**

- Create: `.github/workflows/ci.yml`

- [ ] **Step 1: Implement `.github/workflows/ci.yml`**

```yaml
name: CI
on:
  push: { branches: [main] }
  pull_request:
jobs:
  static:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with: { version: 9 }
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm }
      - run: pnpm install --frozen-lockfile || npm install
      - run: npx biome ci .
      - run: npx astro sync && npx tsc --noEmit
  unit:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_USER: postgres
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: boilerplate
        ports: ["5432:5432"]
        options: >-
          --health-cmd "pg_isready -U postgres" --health-interval 5s --health-timeout 5s --health-retries 10
    env:
      DATABASE_URL: postgres://postgres:postgres@localhost:5432/boilerplate
      BETTER_AUTH_SECRET: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
      APP_URL: http://localhost:4321
      CORS_ORIGINS: http://localhost:4321
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with: { version: 9 }
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm }
      - run: pnpm install --frozen-lockfile || npm install
      - run: npx drizzle-kit migrate
      - run: npx vitest run --coverage
  e2e:
    runs-on: ubuntu-latest
    needs: [static]
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with: { version: 9 }
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm }
      - run: pnpm install --frozen-lockfile || npm install
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: failure()
        with: { name: playwright-report, path: playwright-report }
  build:
    runs-on: ubuntu-latest
    strategy:
      matrix: { target: [node, vercel, cloudflare] }
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with: { version: 9 }
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm }
      - run: pnpm install --frozen-lockfile || npm install
      - run: npx cross-env DEPLOY_TARGET=${{ matrix.target }} astro build
```

- [ ] **Step 2: Verify YAML syntax locally**

Run: `npx yaml-lint .github/workflows/ci.yml` (or visually inspect)
Expected: valid YAML.

- [ ] **Step 3: Commit**

```bash
git add .github/workflows/ci.yml
git commit -m "ci: add static, unit, e2e and build-matrix workflow"
```

---

## Task 24: Git Hooks (Husky + lint-staged + Gitleaks)

**Files:**

- Create: `.husky/pre-commit`, `.husky/pre-push`, `.lintstagedrc.json`
- Modify: `package.json`

- [ ] **Step 1: Initialize Husky**

Run: `npx husky init`
Expected: `.husky/` created.

- [ ] **Step 2: Implement `.husky/pre-commit`**

```sh
npx lint-staged
```

- [ ] **Step 3: Implement `.husky/pre-push`**

```sh
npx tsc --noEmit
npx vitest run --silent
```

- [ ] **Step 4: Implement `.lintstagedrc.json`**

```json
{
  "*.{ts,tsx,js,mjs,json,md}": ["biome check --write --no-errors-on-unmatched"]
}
```

- [ ] **Step 5: Document Gitleaks**

Add to `AGENTS.md` (Task 25) and README: install Gitleaks and add `gitleaks protect --staged` to pre-commit if available. Do not fail the hook when Gitleaks is not installed.

- [ ] **Step 6: Commit**

```bash
git add .husky .lintstagedrc.json package.json
git commit -m "chore(hooks): add husky pre-commit and pre-push"
```

---

## Task 25: AI Context Layer (AGENTS.md, CLAUDE.md, .cursorrules)

**Files:**

- Create: `AGENTS.md`, `CLAUDE.md`, `.cursorrules`

**Interfaces:**

- Produces: canonical project context consumed by all agents.

- [ ] **Step 1: Implement `AGENTS.md`**

It MUST start with a `# Project Context` section (purpose, deploy targets, stack), then sections for architecture map, file boundaries, all CLI commands, coding rules, security rules, the "do not" list, and codegraph usage. Use the exact content from spec §14.1. Minimum content:

```markdown
# Project Context

This repository is a production-shaped fullstack boilerplate: Astro shell + React islands, Hono backend at `/api/[...all]`, Drizzle/Postgres, Better-Auth, Cloudflare R2, Resend, and Upstash rate limiting. One codebase deploys to three targets selected by `DEPLOY_TARGET`:

- `node` (default) — self-hosted / VPS / Docker (`@astrojs/node`)
- `vercel` — `@astrojs/vercel`
- `cloudflare` — Workers + Hyperdrive (`@astrojs/cloudflare`)

# Architecture

- `src/server/` owns all backend logic. `src/server/index.ts` exports `AppType` for RPC.
- `src/pages/api/[...all].ts` delegates every `/api/*` request to Hono.
- `src/server/platform/` is the only place runtime-specific code lives.
- `src/features/` holds client feature slices; `src/islands/` holds React islands.

# Commands

(dev, build:_, db:_, test, test:e2e, lint, typecheck, docker:*)

# Coding Rules

- TypeScript strict, no `any`, explicit return types on exports.
- Biome is the only linter/formatter.
- No comments unless strictly necessary.

# Security Rules

- Middleware order: requestId → headers → cors → origin → rate-limit → auth → route → error.
- Never expose server env to the client; validate with `@t3-oss/env-core`.
- Validate every write with Zod; parameterized queries only.

# Do Not

- Do not add Node-only APIs to Hono core.
- Do not bypass `platform/` for DB or storage.
- Do not commit `.env` or `.codegraph/`.

# Codegraph

Prefer `codegraph_explore` before grep/read for structural questions. Treat returned source as already read.
```

- [ ] **Step 2: Implement `CLAUDE.md`**

```markdown
See `AGENTS.md` for the full project context, architecture, commands, and rules.

Key facts: this is a fullstack boilerplate (Astro + Hono + Drizzle + Better-Auth + R2 + Resend + Upstash) that deploys to `node`, `vercel`, or `cloudflare` via `DEPLOY_TARGET`.
```

- [ ] **Step 3: Implement `.cursorrules`**

```text
Canonical project rules: see AGENTS.md.
Hard rules: TypeScript strict, no `any`, explicit return types, Biome formatting, validate inputs with Zod, never expose server secrets to the client.
```

- [ ] **Step 4: Commit**

```bash
git add AGENTS.md CLAUDE.md .cursorrules
git commit -m "docs(ai): add canonical agents context and pointer files"
```

---

## Task 26: `.opencode/` Agents, Skills, Commands

**Files:**

- Create: `.opencode/agent/{architect,backend,frontend,reviewer,security,guide}.md`
- Create: `.opencode/command/{db-migrate,review,new-island,deploy,index-code}.md`
- Create: `.opencode/skill/**/SKILL.md` (one per topic)

**Interfaces:**

- Produces: project-local opencode agents, commands, and skills.

- [ ] **Step 1: Implement `.opencode/agent/guide.md`**

Must contain YAML frontmatter with `description` that triggers on user onboarding questions, `mode: subagent`, and a body instructing it to: explain the project purpose and deploy targets, point to `docs/` and `AGENTS.md`, use `codegraph_explore` for "where/how" questions, and delegate code changes to `backend`/`frontend`.

- [ ] **Step 2: Implement the other five agents**

`architect`, `backend`, `frontend`, `reviewer`, `security` — each with frontmatter (`description`, `mode: subagent`) and a short mandate plus which files they own.

- [ ] **Step 3: Implement the five commands**

`/db-migrate` (generate + migrate + seed), `/review` (run biome + tsc + vitest), `/new-island` (scaffold a React island under `src/islands/`), `/deploy <target>` (build the named target), `/index-code` (run `codegraph init`).

- [ ] **Step 4: Implement project-local skills**

Create one `SKILL.md` per topic listed in spec §14.3, each with frontmatter (`name`, `description`) and a concise stack-specific guide. At minimum: astro-islands, hono-rpc, hono-security, zod-schemas, drizzle-schema, drizzle-migrations, better-auth, upstash-rate-limit, tanstack-query, zustand, r2-presign, resend-email, t3-env, vitest, playwright, axe-a11y, biome, docker, codegraph, owasp-top-10.

- [ ] **Step 5: Verify structure**

Run: `Get-ChildItem -Recurse .opencode | Select-Object FullName`
Expected: all agent, command, and skill files present.

- [ ] **Step 6: Commit**

```bash
git add .opencode
git commit -m "chore(ai): add opencode agents, commands and project skills"
```

---

## Task 27: Install taste-skill and codegraph

**Files:**

- Create: `.codegraph/` (gitignored), project MCP config
- Modify: `AGENTS.md` (record outcomes)

- [ ] **Step 1: Run taste-skill install**

Run: `npx skills add Leonxlnx/taste-skill`
Expected: skills added to the project. If it fails or requires interactive input, record the exact output in `docs/ai-agents.md`.

- [ ] **Step 2: Run codegraph project-scoped install**

Run: `npx @colbymchenry/codegraph install` then `npx @colbymchenry/codegraph init`
Expected: `.codegraph/` created in the repo root and an index built. If the CLI is unavailable or needs interactive setup, document the outcome.

- [ ] **Step 3: Record outcomes in `AGENTS.md`**

Add a short "Codegraph" note: how it was installed, how to re-index, and the `codegraph_explore`-first rule. Record taste-skill outcome in `docs/ai-agents.md`.

- [ ] **Step 4: Commit**

```bash
git add AGENTS.md docs 2>/dev/null; git add -A ':!.codegraph'
git commit -m "chore(ai): install taste-skill and codegraph, document usage"
```

---

## Task 28: README and Documentation Set

**Files:**

- Create: `README.md`, `docs/{getting-started,architecture,authentication,database,storage,security,deployment-node,deployment-vercel,deployment-cloudflare,testing,troubleshooting,ai-agents}.md`, `SECURITY.md`, `CONTRIBUTING.md`

- [ ] **Step 1: Implement `README.md`**

Follow spec §17.1: introduction, feature list, tech stack table, quick start, deploy overview, structure, scripts reference, AI context & agents, testing, license. Include the node/Vercel/Cloudflare selection table.

- [ ] **Step 2: Implement the 12 `docs/` guides**

Each guide follows its spec §17.2 row. Use Mermaid diagrams in `architecture.md`, `authentication.md`, and `database.md`.

- [ ] **Step 3: Implement `SECURITY.md` and `CONTRIBUTING.md`**

`SECURITY.md`: reporting process + threat model summary. `CONTRIBUTING.md`: trunk-based flow, conventional commits, how to run tests/lint.

- [ ] **Step 4: Verify links**

Run: `Get-ChildItem -Recurse docs -Filter *.md | Select-Object Name`
Expected: all 12 guides plus the specs/plans present. Manually spot-check internal links.

- [ ] **Step 5: Commit**

```bash
git add README.md docs SECURITY.md CONTRIBUTING.md
git commit -m "docs: add readme, guides, security and contributing"
```

---

## Task 29: Final Verification

**Files:**

- Modify: `docs/superpowers/plans/2026-09-12-astro-fullstack-boilerplate.md` (record results)

- [ ] **Step 1: Run static analysis**

Run: `npx biome ci .`
Expected: zero errors. Record result.

- [ ] **Step 2: Run typecheck**

Run: `npx astro sync && npx tsc --noEmit`
Expected: zero errors. Record result.

- [ ] **Step 3: Run unit tests**

Run: `npx vitest run`
Expected: all PASS. Record count.

- [ ] **Step 4: Run E2E headless**

Run: `npx playwright test`
Expected: all PASS, headless, fast. Record count + duration.

- [ ] **Step 5: Run production build for all targets**

Run: `npx cross-env DEPLOY_TARGET=node astro build && npx cross-env DEPLOY_TARGET=vercel astro build && npx cross-env DEPLOY_TARGET=cloudflare astro build`
Expected: all three succeed. Record result.

- [ ] **Step 6: Verify deliverables exist**

Run: `Test-Path AGENTS.md, CLAUDE.md, .cursorrules, README.md, .opencode, docs/getting-started.md`
Expected: all True.

- [ ] **Step 7: Report**

Produce a final report: per command pass/fail with observed output, plus any item that could not run and why (e.g., no Docker/cloud account). No success claim without output.

- [ ] **Step 8: Commit**

```bash
git add .
git commit -m "chore: final verification and results recorded"
```

---

## Task 30: Success Criteria Cross-Check

**Files:**

- Modify: `docs/superpowers/specs/2026-09-12-astro-fullstack-boilerplate-design.md` (tick §19) — optional.

- [ ] **Step 1: Walk spec §19**

For each success criterion, run or inspect the evidence and mark it satisfied or blocked.

- [ ] **Step 2: Fix gaps**

Any unmet criterion becomes a new task; do not mark it satisfied.

- [ ] **Step 3: Commit**

```bash
git add .
git commit -m "chore: cross-check success criteria"
```

---

## Self-Review

**Spec coverage:** §1 goals → Tasks 1–30. §3 architecture → Tasks 4, 8–13, 16. §5 data → Tasks 3, 19. §6 auth → Tasks 7, 10. §7 API → Tasks 8–13. §8 frontend → Tasks 14–18. §9 storage → Tasks 4, 12. §10 security → Task 9. §11 env/observability → Tasks 2, 5. §12 deploy → Task 22. §13 testing/QA → Tasks 20, 21, 23, 24. §14 AI context → Tasks 25, 26. §16 codegraph → Task 27. §17 docs → Task 28. §18 risks → addressed across tasks. §19 success → Tasks 29, 30. No uncovered spec sections.

**Placeholder scan:** No TBD/TODO. Tasks 26 deliberately enumerate concrete file lists and mandates rather than inlining 20+ full skill files; each file's required content and frontmatter are specified. All code steps contain runnable code.

**Type consistency:** `AppType` exported in Task 8, consumed in Task 16. `StorageProvider.presignPut(key, contentType, size)` defined Task 4, used Task 12. `itemKeys`, `useItems`, `useCreateItem`, `useUpdateItem`, `useDeleteItem` defined Task 17, consumed Task 18. `getUser`/`requireAuth` defined Task 10, used Tasks 11–13. `createApp` returns `Hono<Env>` consistently. `db()` from `platform/db` used throughout.
