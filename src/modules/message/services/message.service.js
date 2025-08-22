import messageModel from "../../../DB/models/message.model.js";
import userModel from "../../../DB/models/user.model.js";
import { asyncHandler } from "../../../utils/error/error.js";
import { successResponse } from "../../../utils/response/success.response.js";

export const sendMessage = asyncHandler(async (req, res, next) => {
  const { message, recipientId } = req.body;
  if (!(await userModel.findOne({ _id: recipientId, isDeleted: false }))) {
    return next(new Error("Invalid recipient", { cause: 400 }));
  }
  const newMessage = await messageModel.create({ message, recipientId });
  return successResponse({
    res,
    data: { message: newMessage },
    status: 201,
  });
});

export const deleteMessage = asyncHandler(async (req, res, next) => {
  const { messageId } = req.params;
  const message = await messageModel.findByIdAndUpdate(
    messageId,
    { isDeleted: true },
    { new: true }
  );
  if (!message) {
    return next(new Error("Message not found", { cause: 404 }));
  }
  return successResponse({
    res,
    data: { message },
    status: 200,
  });
});
