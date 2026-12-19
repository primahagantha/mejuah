#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { stdin as input, stdout as output } from "node:process";
import { createInterface } from "node:readline/promises";

const DEFAULT_REPO = "https://github.com/primahagantha/mejuah-boilerplate.git";

function slugify(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseArgs(argv) {
  const args = { name: "", target: "", billing: "", orgs: "", yes: false, repo: DEFAULT_REPO };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--yes" || a === "-y") args.yes = true;
    else if (a === "--name") args.name = argv[++i] ?? "";
    else if (a === "--target") args.target = argv[++i] ?? "";
    else if (a === "--billing") args.billing = argv[++i] ?? "";
    else if (a === "--orgs") args.orgs = argv[++i] ?? "";
    else if (a === "--repo") args.repo = argv[++i] ?? DEFAULT_REPO;
    else if (a === "--help" || a === "-h") {
      console.log(`Usage: npm create mejuah@latest [project-name] [options]

Options:
  --target <node|vercel|cloudflare>      Deploy target (default: node)
  --billing <none|stripe|midtrans|xendit> Billing provider (default: none)
  --orgs <true|false>                    Keep organizations/RBAC (default: true)
  --repo <git-url>                       Override template repository URL
  -y, --yes                              Skip prompts and use defaults
  -h, --help                             Show this help message`);
      process.exit(0);
    } else if (!a.startsWith("-") && !args.name) {
      args.name = a;
    }
  }
  return args;
}

async function main() {
  const flags = parseArgs(process.argv.slice(2));
  let rawName = flags.name;
  let target = flags.target;
  let billing = flags.billing;
  let includeOrgs = flags.orgs ? flags.orgs !== "false" : undefined;

  if (!flags.yes && input.isTTY) {
    const rl = createInterface({ input, output });
    try {
      console.log("\n  Mejuah Boilerplate — create-mejuah\n");
      if (!rawName)
        rawName = (await rl.question("Project name (my-mejuah-app): ")) || "my-mejuah-app";
      if (!target) {
        const t =
          (await rl.question("Deploy target [node / vercel / cloudflare] (node): ")) || "node";
        target = ["node", "vercel", "cloudflare"].includes(t) ? t : "node";
      }
      if (!billing) {
        const b =
          (await rl.question("Billing provider [none / stripe / midtrans / xendit] (none): ")) ||
          "none";
        billing = ["none", "stripe", "midtrans", "xendit"].includes(b) ? b : "none";
      }
      if (includeOrgs === undefined) {
        const o = (await rl.question("Keep multi-tenant organizations/RBAC? [Y/n]: ")) || "y";
        includeOrgs = o.toLowerCase().startsWith("y");
      }
    } finally {
      rl.close();
    }
  }

  rawName = rawName || "my-mejuah-app";
  target = ["node", "vercel", "cloudflare"].includes(target) ? target : "node";
  billing = ["none", "stripe", "midtrans", "xendit"].includes(billing) ? billing : "none";
  includeOrgs = includeOrgs ?? true;

  const slug = slugify(rawName) || "my-mejuah-app";
  const destDir = path.resolve(process.cwd(), slug);
  if (existsSync(destDir)) {
    console.error(`Error: directory "${slug}" already exists.`);
    process.exit(1);
  }

  console.log(`\nCloning Mejuah template into ./${slug} ...`);
  const clone = spawnSync("git", ["clone", "--depth", "1", flags.repo, destDir], {
    stdio: "inherit",
  });
  if (clone.status !== 0) {
    console.error("\nFailed to clone template repository. Check git access or pass --repo <url>.");
    process.exit(1);
  }

  await rm(path.join(destDir, ".git"), { recursive: true, force: true });
  await rm(path.join(destDir, "packages/create-mejuah"), { recursive: true, force: true });

  const pkgPath = path.join(destDir, "package.json");
  const pkg = JSON.parse(await readFile(pkgPath, "utf8"));
  pkg.name = slug;
  pkg.version = "0.1.0";
  await writeFile(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, "utf8");

  const envPath = path.join(destDir, ".env.example");
  if (existsSync(envPath)) {
    let envText = await readFile(envPath, "utf8");
    envText = envText
      .replace(/^DEPLOY_TARGET=.*/m, `DEPLOY_TARGET=${target}`)
      .replace(/^BILLING_PROVIDER=.*/m, `BILLING_PROVIDER=${billing}`)
      .replace(/^PUBLIC_APP_NAME=.*/m, `PUBLIC_APP_NAME=${rawName.trim() || slug}`)
      .replace(/\/mejuah$/m, `/${slug.replace(/-/g, "_")}`);
    await writeFile(envPath, envText, "utf8");
  }

  if (!includeOrgs) {
    await rm(path.join(destDir, "src/server/routes/orgs.ts"), { force: true });
    await rm(path.join(destDir, "src/server/middleware/rbac.ts"), { force: true });
    const idxPath = path.join(destDir, "src/server/index.ts");
    if (existsSync(idxPath)) {
      const idx = (await readFile(idxPath, "utf8"))
        .replace('import { orgsRoutes } from "./routes/orgs";\n', "")
        .replace('  .route("/orgs", orgsRoutes)\n', "");
      await writeFile(idxPath, idx, "utf8");
    }
  }

  console.log(`\nCreated ${slug}. Next steps:\n`);
  console.log(`  cd ${slug}`);
  console.log("  pnpm install");
  console.log("  cp .env.example .env");
  console.log("  pnpm docker:up && pnpm db:migrate && pnpm db:seed");
  console.log("  pnpm dev\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
