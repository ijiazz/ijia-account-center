import { sql } from "@/db/statement.ts";
import { dbPool } from "@/db/client.ts";
import { HttpError } from "@/common/errors.ts";
import { hashPasswordBackEnd } from "../-services/password.ts";
import { AccountInfo } from "@ijia/account-dto";

export async function changeAccountPassword(uid: number, oldPwd: string, newPwd: string) {
  const salt = crypto.randomUUID().replaceAll("-", ""); //16byte
  const password = await hashPasswordBackEnd(newPwd, salt);

  await using conn = dbPool.begin("REPEATABLE READ");

  const userInfo = await conn
    .query(sql<LoginUserInfo>`SELECT password,pwd_salt FROM public.user WHERE id=${uid} AND NOT is_deleted FOR UPDATE`)
    .firstRow();
  if (!userInfo) throw new HttpError(409, { message: "用户不存在" });

  await expectPasswordIsEqual(userInfo, oldPwd);
  await conn.query(sql`UPDATE public.user SET password=${password},pwd_salt=${salt} WHERE id=${uid}`).execute();
  await conn.commit();
}
export async function resetAccountPassword(email: string, newPwd: string) {
  const salt = crypto.randomUUID().replaceAll("-", ""); //16byte
  const password = await hashPasswordBackEnd(newPwd, salt);

  const count = await dbPool
    .query(sql`UPDATE public.user SET password=${password},pwd_salt=${salt} WHERE email=${email} AND NOT is_deleted`)
    .rowCount();
  if (count === 0) {
    throw new HttpError(409, { message: "账号不存在" });
  }
}
export async function changeAccountEmail(userId: number, newEmail: string) {
  const q = sql`UPDATE public.user SET email=${newEmail} WHERE id=${userId} AND NOT is_deleted AND NOT EXISTS (SELECT 1 FROM public.user WHERE email=${newEmail})`;
  const count = await dbPool.query(q).rowCount();
  if (count === 0) {
    throw new HttpError(409, { message: "账号不存在" });
  }
}

/** 这是公开的，每个用户都能获取 */
export async function getUserInfo(userId: number): Promise<AccountInfo | null> {
  const q = sql<AccountInfo>`SELECT id::text AS user_id,email,'/file/avatar/'||avatar AS avatar_url,COALESCE(nickname,id::text) AS nickname FROM public.user WHERE id=${userId}`;
  return dbPool.query(q).firstRow();
}

async function expectPasswordIsEqual(user: LoginUserInfo, inputPassword: string): Promise<void> {
  if (user.pwd_salt && user.password) {
    inputPassword = await hashPasswordBackEnd(inputPassword, user.pwd_salt);
  }

  const errMessage = "账号或密码错误";
  if (typeof inputPassword === "string") {
    if (user.password !== inputPassword) throw new HttpError(401, { message: errMessage });
  } else {
    if (inputPassword) throw new HttpError(401, { message: errMessage });
  }
}
type LoginUserInfo = {
  password?: string;
  pwd_salt?: string;
};
