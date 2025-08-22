import userModel from "../../../DB/models/user.model.js";
import { asyncHandler } from "../../../utils/error/error.js";
import { successResponse } from "../../../utils/response/success.response.js";
import { compareHash, generateHash } from "../../../utils/security/hash.js";
import { generateDecryption } from "../../../utils/security/encryption.js";
import messageModel from "../../../DB/models/message.model.js";

export const profile = asyncHandler(async (req, res, next) => {
  const messages = await messageModel.find({
    recipientId: req.user._id,
    isDeleted: false,
  });
  req.user.phone = generateDecryption({ cipherText: req.user.phone });
  return successResponse({
    res,
    data: { user: req.user, messages },
    status: 200,
  });
});

export const updateProfile = asyncHandler(async (req, res, next) => {
  const user = await userModel.findByIdAndUpdate(req.user._id, req.body, {
    new: true,
    runValidators: true,
  });

  return successResponse({ res, data: { user }, status: 200 });
});

export const updatePassword = asyncHandler(async (req, res, next) => {
  const { oldPassword, newPassword, confirmPassword } = req.body;

  if (newPassword !== confirmPassword) {
    return next(new Error("New passwords do not match", { cause: 400 }));
  }

  if (!compareHash({ plaintext: oldPassword, hashValue: req.user.password })) {
    return next(new Error("Current password is incorrect", { cause: 401 }));
  }
  const hashPassword = generateHash({ plaintext: newPassword });

  const user = await userModel.findByIdAndUpdate(
    req.user._id,
    { password: hashPassword, changePasswordTime: new Date() },
    { new: true, runValidators: true }
  );

  return successResponse({
    res,
    message: "Password Updated Successfully ",
    data: { user },
    status: 200,
  });
});
export const freezeAccount = asyncHandler(async (req, res, next) => {
  const user = await userModel.findByIdAndUpdate(
    req.user._id,
    { isDeleted: true, changePasswordTime: new Date() },
    {
      new: true,
      runValidators: true,
    }
  );
  return successResponse({
    res,
    message: "Account Frozen Successfully",
    data: { user },
    status: 200,
  });
});

export const shareProfile = asyncHandler(async (req, res, next) => {
  const user = await userModel
    .findOne({
      _id: req.params.userId,
      isDeleted: false,
    })
    .select("username email");

  return user
    ? successResponse({
        res,
        message: "Profile Shared Successfully",
        data: { user },
        status: 200,
      })
    : next(new Error("Invalid profile", { cause: 404 }));
});
