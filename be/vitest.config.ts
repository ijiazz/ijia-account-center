import type { ViteUserConfig } from "vitest/config";

export default {
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    include: ["./test/**/*.test.ts"],
    setupFiles: ["./test/asserts/asserts.ts", "./test/setup/db.ts"],
    globalSetup: ["./test/setup/global_setup.ts"],
  },
} satisfies ViteUserConfig;
