import { defineConfig } from "vitest/config";
import path from "node:path";

// Fixed time zone so date tests behave the same on every machine.
process.env.TZ = "Africa/Nairobi";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: { include: ["tests/**/*.test.ts"], environment: "node" },
});
