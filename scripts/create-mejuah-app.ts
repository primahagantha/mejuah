import { cp, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { stdin as input, stdout as output } from "node:process";
import { createInterface } from "node:readline/promises";

const EXCLUDED = new Set([
  ".git",
  "node_modules",
  "dist",
  ".astro",
  ".codegraph",
  "coverage",
  "playwright-report",
  "test-results",
  ".vercel",
  ".wrangler",
  ".superpowers",
  ".env",
]);

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function main(): Promise<void> {
  const rl = createInterface({ input, output });
  try {
    console.log("\n  Mejuah Boilerplate — Interactive Project Scaffold\n");
    const rawName = (await rl.question("Project name (my-mejuah-app): ")) || "my-mejuah-app";
    const slug = slugify(rawName) || "my-mejuah-app";
    const targetInput =
      (await rl.question("Deploy target [node / vercel / cloudflare] (node): ")) || "node";
    const target = ["node", "vercel", "cloudflare"].includes(targetInput) ? targetInput : "node";
    const billingInput =
      (await rl.question("Billing provider [none / stripe / midtrans / xendit] (none): ")) ||
      "none";
    const billing = ["none", "stripe", "midtrans", "xendit"].includes(billingInput)
      ? billingInput
      : "none";
    const includeOrgs = (
      (await rl.question("Keep multi-tenant organizations/RBAC? [Y/n]: ")) || "y"
    )
      .toLowerCase()
      .startsWith("y");

    const sourceDir = process.cwd();
    const destDir = path.resolve(path.dirname(sourceDir), slug);

    console.log(`\nScaffolding ${slug} into ${destDir} ...`);
    await cp(sourceDir, destDir, {
      recursive: true,
      filter: (src) => {
        const rel = path.relative(sourceDir, src);
        if (!rel) return true;
        const first = rel.split(path.sep)[0] ?? "";
        return !EXCLUDED.has(first);
      },
    });

    const pkgPath = path.join(destDir, "package.json");
    const pkg = JSON.parse(await readFile(pkgPath, "utf8")) as Record<string, unknown>;
    pkg.name = slug;
    pkg.version = "0.1.0";
    await writeFile(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, "utf8");

    const envExamplePath = path.join(destDir, ".env.example");
    let envText = await readFile(envExamplePath, "utf8");
    envText = envText
      .replace(/^DEPLOY_TARGET=.*/m, `DEPLOY_TARGET=${target}`)
      .replace(/^BILLING_PROVIDER=.*/m, `BILLING_PROVIDER=${billing}`)
      .replace(/^PUBLIC_APP_NAME=.*/m, `PUBLIC_APP_NAME=${rawName.trim() || slug}`)
      .replace(/\/mejuah$/m, `/${slug.replace(/-/g, "_")}`);
    await writeFile(envExamplePath, envText, "utf8");

    if (!includeOrgs) {
      await rm(path.join(destDir, "src/server/routes/orgs.ts"), { force: true });
      await rm(path.join(destDir, "src/server/middleware/rbac.ts"), { force: true });
      const idxPath = path.join(destDir, "src/server/index.ts");
      const idx = (await readFile(idxPath, "utf8"))
        .replace('import { orgsRoutes } from "./routes/orgs";\n', "")
        .replace('  .route("/orgs", orgsRoutes)\n', "");
      await writeFile(idxPath, idx, "utf8");
    }

    console.log(`\nDone. Next steps:\n`);
    console.log(`  cd ${slug}`);
    console.log("  pnpm install");
    console.log("  cp .env.example .env");
    console.log("  pnpm docker:up && pnpm db:migrate && pnpm db:seed");
    console.log("  pnpm dev\n");
  } finally {
    rl.close();
  }
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
