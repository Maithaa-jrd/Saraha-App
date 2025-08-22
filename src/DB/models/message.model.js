import { model, Schema, Types } from "mongoose";
import mongoose from "mongoose";

const messageSchema = new Schema(
  {
    message: {
      type: String,
      minlength: 5,
      maxlength: 50000,
      required: true,
      trim: true,
    },
    recipientId: { type: Types.ObjectId, ref: "User", required: true },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);
const messageModel = mongoose.model.Message || model("Message", messageSchema);
export default messageModel;
