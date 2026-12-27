import { setDbPool } from "@ijia/school-db/query";
import { env } from "@/playwright.config.ts";
import { connectFromNet, PgPool } from "@asla/pg";
import { parserDbConnectUrl } from "@ijia/school-db/testlib";

export const dbPool = new PgPool({
  maxConnections: 5,
  create() {
    const url = env.DATABASE_URL;
    if (!url) throw new Error("E2E requires a temporary DATABASE_URL");
    return connectFromNet(parserDbConnectUrl(url));
  },
});
setDbPool(dbPool);
