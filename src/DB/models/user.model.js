import mongoose from "mongoose";
import { model, Schema } from "mongoose";
import { userRoles } from "../../middleware/auth.middleware.js";

const userSchema = new Schema(
  {
    username: {
      type: String,
      minLength: 2,
      maxLength: 25,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      unique: true,
      required: true,
    },
    confirmEmail: {
      type: Boolean,
      default: false,
    },
    confirmEmailOTP: String,
    newEmail: {
      type: String,
    },
    password: {
      type: String,
      required: true,
    },
    gender: {
      type: String,
      enum: ["Male", "Female"],
      default: "Male",
    },
    DOB: Date,
    address: String,
    phone: String,
    image: String,
    role: {
      type: String,
      enum: Object.values(userRoles),
      default: userRoles.user,
    },
    resetPasswordToken: String,
    resetPasswordExpires: Date,
    changePasswordTime: Date,
    signupOTP: String,
    signupOTPExpiration: Date,
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const userModel = mongoose.models.User || model("User", userSchema);

export default userModel;
