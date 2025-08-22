import userModel from "../../../DB/models/user.model.js";
import { successResponse } from "../../../utils/response/success.response.js";
import { emailEvent, sendOTP } from "../../../utils/events/email.event.js";
import { asyncHandler } from "../../../utils/error/error.js";
import { compareHash, generateHash } from "../../../utils/security/hash.js";
import { generateEncryption } from "../../../utils/security/encryption.js";
import { generateToken, verifyToken } from "../../../utils/security/token.js";
import joi from "joi";
import { sendEmail } from "../../../utils/email/send.email.js";
import bcrypt from "bcrypt";

export const signupValidationSchema = joi.object({
  username: joi.string().min(3).max(30).required(),
  email: joi.string().email().required(),
  password: joi.string().min(8).required(),
  confirmationPassword: joi.ref("password"),
  phone: joi.string().min(10).max(15).required(),
});

export const signup = asyncHandler(async (req, res, next) => {
  const { username, email, password, confirmationPassword, phone } = req.body;

  if (password !== confirmationPassword) {
    return next(new Error(`Passwords do not match `, { cause: 400 }));
  }

  if (await userModel.findOne({ email })) {
    return next(new Error(`User already exists`, { cause: 409 }));
  }

  const hashedPassword = generateHash({
    plaintext: password,
    salt: 9,
  });
  const encryptPhone = generateEncryption({ plaintext: phone });

  const user = await userModel.create({
    username,
    email,
    password: hashedPassword,
    phone: encryptPhone,
  });
  emailEvent.emit("sendConfirmEmail", { email });
  return successResponse({
    res,
    message: "User registered successfully",
    data: user,
    status: 201,
  });
});

export const confirmEmail = asyncHandler(async (req, res, next) => {
  const { authorization } = req.headers;

  const decoded = verifyToken({
    token: authorization,
    signature: process.env.EMAIL_TOKEN_SIGNATURE,
  });

  const user = await userModel.findOneAndUpdate(
    { email: decoded.email },
    { confirmEmail: true },
    { new: true }
  );

  return successResponse({
    res,
    message: "Email confirmed successfully",
    data: user,
    status: 201,
  });
});

export const signupOTP = asyncHandler(async (req, res, next) => {
  const { username, email, password, confirmationPassword, phone } = req.body;
  if (await userModel.findOne({ email })) {
    return next(new Error("email is already exist ", { cause: 409 }));
  }
  if (password !== confirmationPassword) {
    return next(new Error("Passwords do not match ", { cause: 400 }));
  }

  const hashedPassword = await generateHash({
    plaintext: password,
    salt: 9,
  });

  const encryptPhone = generateEncryption({ plaintext: phone });
  const user = await userModel.create({
    username: username,
    email,
    password: hashedPassword,
    phone: encryptPhone,
  });
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const hashedOTP = await generateHash({ plaintext: otp });
  await userModel.findOneAndUpdate(
    { email },
    {
      signupOTP: hashedOTP,
      signupOTPExpires: Date.now() + 10 * 60 * 1000,
    }
  );

  sendOTP.emit("sendOtp", { email, otp });

  return successResponse({
    res,
    message: "We have send you OTP please Check your email",
    data: user,
    status: 201,
  });
});

export const verifyOTP = asyncHandler(async (req, res, next) => {
  const { email, otp } = req.body;

  const user = await userModel.findOne({ email });
  if (!user) {
    return next(new Error("User not found", { cause: 404 }));
  }

  if (Date.now() > user.signupOTPExpires) {
    return next(new Error("OTP expired", { cause: 400 }));
  }
  const isOTPValid = await compareHash({
    plaintext: otp.toString(),
    hashValue: user.signupOTP,
  });

  console.log("User OTP:", otp.toString());
  console.log("Stored OTP:", user.signupOTP);
  console.log("Is OTP Valid:", isOTPValid);
  if (!isOTPValid) {
    return next(new Error("Invalid OTP", { cause: 400 }));
  }

  user.signupOTP = undefined;
  user.signupOTPExpires = undefined;

  await user.save();

  return successResponse({ res, message: "OTP verified successfully" });
});
