import cloudflare from "@astrojs/cloudflare";
import node from "@astrojs/node";
import react from "@astrojs/react";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

const target = process.env.DEPLOY_TARGET ?? "node";
const adapters = { node: node({ mode: "standalone" }), vercel: vercel(), cloudflare: cloudflare() };

export default defineConfig({
  output: "server",
  adapter: adapters[target] ?? adapters.node,
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
  site: process.env.APP_URL ?? "http://localhost:4321",
});
