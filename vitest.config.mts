import { defineConfig } from "vitest/config";

// Unit tests for the zone's pure logic (lib/**). Pages are covered by the workspace e2e suite (nextshop-infra/e2e).
export default defineConfig({
  test: {
    environment: "node",
    include: ["lib/**/*.test.ts"],
  },
});
