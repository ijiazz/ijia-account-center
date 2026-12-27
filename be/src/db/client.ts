import { setDbPool } from "@ijia/school-db/query";
import { ENV } from "@/config.ts";
import { connectFromNet, PgNetConnectOptions, PgPool } from "@asla/pg";

let currentConnectOption: PgNetConnectOptions | null = null;
function getConnectOption(): PgNetConnectOptions {
  if (currentConnectOption) return currentConnectOption;
  let urlText = ENV.DATABASE_URL;

  if (!urlText) {
    throw new Error("未配置 DATABASE_URL环境变量");
  }
  const url = new URL(urlText);
  currentConnectOption = {
    hostname: url.hostname,
    port: Number(url.port || 5432),
    user: url.username,
    password: url.password ? url.password : undefined,
    database: url.pathname.slice(1),
  };
  return currentConnectOption;
}

export const dbPool = new PgPool({
  maxConnections: 5,
  create() {
    const options = getConnectOption();
    return connectFromNet(options);
  },
});
setDbPool(dbPool);

export async function resetDbPool(connectOption: PgNetConnectOptions) {
  await dbPool.close();
  currentConnectOption = connectOption;
  dbPool.reopen();
  return dbPool;
}
