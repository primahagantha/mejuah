import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    setupFiles: ["./tests/setup.ts"],
    environment: "jsdom",
    environmentMatchGlobs: [["tests/unit/routes/**", "node"], ["tests/unit/**", "node"]],
    include: ["tests/unit/**/*.test.{ts,tsx}"],
    coverage: { provider: "v8", reporter: ["text", "lcov"] },
  },
});
