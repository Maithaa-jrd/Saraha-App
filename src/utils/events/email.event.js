import { EventEmitter } from "node:events";
import { sendEmail } from "../email/send.email.js";
import { confirmationEmailTEMP } from "../email/confirmation.template.js";
import { generateToken } from "../security/token.js";
import { resetPasswordTEMP } from "../email/restPassword.template.js";
import { otpTEMP } from "../email/sendOTP.template.js";
export const emailEvent = new EventEmitter();
emailEvent.on("sendConfirmEmail", async ({ email } = {}) => {
  const emailToken = generateToken({
    payload: { email: email },
    signature: process.env.EMAIL_TOKEN_SIGNATURE,
  });
  const emailLink = `${process.env.FE_URL}/Confirm-Email/${emailToken}`;
  const html = confirmationEmailTEMP({ link: emailLink });

  await sendEmail({ to: email, subject: "Confirm Email", html: html });
});
export const resetPasswordEvent = new EventEmitter();
resetPasswordEvent.on(
  "sendResetPasswordReq",
  async ({ email, emailToken } = {}) => {
    const emailLink = `${process.env.FE_URL}/Reset Password/${emailToken}`;
    const html = resetPasswordTEMP({ link: emailLink });

    await sendEmail({ to: email, subject: "Reset Password", html: html });
  }
);

export const sendOTP = new EventEmitter();
sendOTP.on("sendOtp", async ({ email, otp }) => {
  try {
    const html = otpTEMP({ otp });
    await sendEmail({ to: email, subject: "Your OTP Code", html });
    console.log("OTP Email Sent Successfully to:", email);
  } catch (error) {
    console.error("❌ Failed to send OTP email:", error.message);
  }
});
