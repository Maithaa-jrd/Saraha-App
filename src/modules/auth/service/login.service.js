import userModel from "../../../DB/models/user.model.js";
import { userRoles } from "../../../middleware/auth.middleware.js";
import { successResponse } from "../../../utils/response/success.response.js";
import { asyncHandler } from "../../../utils/error/error.js";
import { compareHash, generateHash } from "../../../utils/security/hash.js";
import { generateToken, verifyToken } from "../../../utils/security/token.js";
import {
  emailEvent,
  resetPasswordEvent,
} from "../../../utils/events/email.event.js";

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  const user = await userModel.findOne({ email });
  if (!user) {
    return next(new Error("In valid credentials", { cause: 401 }));
  }
  if (!user.confirmEmail) {
    return next(new Error("Please confirm your email first", { cause: 400 }));
  }

  if (!compareHash({ plaintext: password, hashValue: user.password })) {
    return next(new Error("Invalid credentials", { cause: 401 }));
  }
  const token = generateToken({
    payload: { id: user._id, isLoggedIn: true },
    signature:
      user.role == userRoles.admin
        ? process.env.TOKEN_SIGNATURE_ADMIN
        : process.env.TOKEN_SIGNATURE,
    options: { expiresIn: 60 * 60 },
  });
  if (user.isDeleted) {
    user.isDeleted = false;
    await user.save();
  }

  return successResponse({
    res,
    message: "Login Successful",
    data: { token },
    status: 200,
  });
});

export const forgotPassword = asyncHandler(async (req, res, next) => {
  const { email } = req.body;
  const user = await userModel.findOne({ email });
  if (!user) return next(new Error("User not found", { cause: 404 }));

  const resetToken = generateToken({
    payload: { id: user._id },
    signature: process.env.TOKEN_SIGNATURE_RESET,
  });

  const hashedToken = generateHash({
    plaintext: resetToken,
    salt: process.env.SALT_RESET,
  });

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;
  await user.save();

  resetPasswordEvent.emit("sendResetPasswordReq", {
    email,
    emailToken: resetToken,
  });

  return successResponse({
    res,
    message: "Reset password link sent to your email",
    status: 200,
  });
});

// export const resetPassword = asyncHandler(async (req, res, next) => {

//   const { password, confirmPassword } = req.body;
//   const { token } = req.params;

//   if (password !== confirmPassword) {
//     return next(new Error("Passwords do not match", { cause: 400 }));
//   }

//   const hashedToken = generateHash({
//     plaintext: token,
//     salt: process.env.SALT_RESET,
//   });
//   console.log("Token from request:", token);
//   console.log("Hashed Token:", hashedToken);
//   console.log(
//     "User Query:",
//     await userModel.findOne({ resetPasswordToken: hashedToken })
//   );
//   const user = await userModel.findOne({
//     resetPasswordToken: token,
//     resetPasswordExpires: { $gt: Date.now() },
//   });

//   if (!user) return next(new Error("Invalid token or expired", { cause: 401 }));

//   user.password = generateHash({ plaintext: password });
//   user.resetPasswordToken = undefined;
//   user.resetPasswordExpires = undefined;
//   await user.save();

//   return successResponse({
//     res,
//     message: "Password reset successful",
//     status: 200,
//   });
// });

export const resetPassword = asyncHandler(async (req, res, next) => {
  const { password, confirmPassword } = req.body;
  const { token } = req.params;

  if (password !== confirmPassword) {
    return next(new Error("Passwords do not match", { cause: 400 }));
  }

  const user = await userModel.findOne({
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) return next(new Error("Invalid token or expired", { cause: 401 }));

  const isMatch = compareHash({
    plaintext: token,
    hashValue: user.resetPasswordToken,
  });

  if (!isMatch) {
    return next(new Error("Invalid token or expired", { cause: 401 }));
  }

  user.password = generateHash({ plaintext: password });
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  return successResponse({
    res,
    message: "Password reset successful",
    status: 200,
  });
});
