import { statement } from "@/db/statement.ts";
import { dbPool } from "@/db/client.ts";
import { CaptchaEmail, emailCaptchaService } from "./Email.service.ts";
import { createEmailCodeHtmlContent } from "./signup-email-code.ts";
import { APP_NAME } from "@/config.ts";
import { select } from "@asla/yoursql";
import { v } from "@/sql/utils.ts";
import { EmailCaptchaActionType, EmailCaptchaQuestion } from "@ijia/account-dto";

export async function sendSignUpEmailCaptcha(email: string): Promise<EmailCaptchaQuestion> {
  const expire = 5 * 60; // 5 分钟有效期
  return sendEmailCaptcha(email, EmailCaptchaActionType.signup, expire, `HI! 您正在注册 ${APP_NAME}账号`);
}
export async function sendResetPassportCaptcha(email: string) {
  const expire = 5 * 60; // 5 分钟有效期

  return sendEmailCaptcha(
    email,
    EmailCaptchaActionType.resetPassword,
    expire,
    `您正在尝试重置密码，如果不是您本人在操作，请忽略`,
  );
}
export async function sendChangeEmailCaptcha(newEmail: string) {
  const expire = 5 * 60; // 5 分钟有效期

  return sendEmailCaptcha(
    newEmail,
    EmailCaptchaActionType.changeEmail,
    expire,
    `您正在修改邮箱，如果不是您本人在操作，请忽略`,
  );
}
export async function sendAccountAuthEmailCaptcha(email: string) {
  const expire = 5 * 60; // 5 分钟有效期

  return sendEmailCaptcha(
    email,
    EmailCaptchaActionType.signAccountToken,
    expire,
    `您正在认证邮箱，如果不是您本人在操作，请忽略。请不要在 ${expire} 秒内泄露此验证码，以免账号被他人盗用`,
  );
}

export async function sendEmailCaptcha(
  email: string,
  actionType: EmailCaptchaActionType,
  expire: number,
  message: string = `${APP_NAME}验证码`,
): Promise<EmailCaptchaQuestion> {
  const code = emailCaptchaService.genCode();
  const htmlContent = createEmailCodeHtmlContent({
    code,
    time: expire,
    message: message,
    appName: APP_NAME,
  });
  const captchaEmail: CaptchaEmail = {
    type: actionType,
    expire,
    code,
    recipient: email,
    html: htmlContent,
  };

  return emailCaptchaService.sendEmailCaptcha(captchaEmail);
}

// 有一些需要用户有效
export async function checkEmailExists(email: string): Promise<number | undefined> {
  const q = statement(
    select<{ email: string; id: number }>({ email: true, id: true })
      .from("public.user")
      .where(`email=${v(email)}`)
      .limit(1),
  );
  const account = await dbPool.query(q).firstRow();
  return account?.id;
}
