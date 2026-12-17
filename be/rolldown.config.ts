import { defineConfig } from "rolldown";

export default defineConfig({
  input: "src/main.ts",
  platform: "node",
  resolve: { alias: { "@": import.meta.dirname + "/src" } },
  output: { file: "dist/server/main.mjs", format: "esm" },
});
