import { test as viTest } from "vitest";
import { connectFromNet, PgPool } from "@asla/pg";
import { createIJiaDb, dropDbIfExists } from "@ijia/school-db/testlib";
import { DB_CONNECT_INFO, PUBLIC_CONNECT_INFO } from "../utils/db.ts";
import { dbPool, resetDbPool } from "@/db/client.ts";

export interface BaseContext {
  ijiaDbPool: PgPool;
  publicDbPool: PgPool;
}
const VITEST_WORKER_ID = +process.env.VITEST_WORKER_ID!;
const DB_NAME_PREFIX = "test_ijia_";

export const test = viTest.extend<BaseContext>({
  async publicDbPool({}, use) {
    resetDbPool(PUBLIC_CONNECT_INFO);
    await use(dbPool);
  },
  async ijiaDbPool({}, use) {
    const dbName = DB_NAME_PREFIX + VITEST_WORKER_ID;
    await createIJiaDb(DB_CONNECT_INFO, dbName, { dropIfExists: true });
    const testDbConnectInfo = { ...DB_CONNECT_INFO, database: dbName };
    resetDbPool(testDbConnectInfo);
    await use(dbPool);
    await clearDropDb(dbPool, dbName);
  },
});
async function clearDropDb(pool: PgPool, dbName: string) {
  const useCount = pool.totalCount - pool.idleCount + pool.connectingCount;
  if (useCount !== 0) {
    console.error(`存在未释放的数据库连接，当前使用中的连接数: ${useCount}`);
  }
  await pool.close();
  try {
    await using conn = await connectFromNet(DB_CONNECT_INFO);
    await dropDbIfExists(conn, dbName);
  } catch (error) {
    console.error(`清理用于测试的数据库 ${dbName} 失败`, error);
  }
  if (useCount !== 0) throw new Error("存在未释放的数据库连接");
}
