import Joi from "joi";
import { Types } from "mongoose";

export const validObjectId = (value, helper) => {
  return Types.ObjectId.isValid(value)
    ? true
    : helper.message("invalid object id");
};
export const sendMessage = Joi.object()
  .keys({
    message: Joi.string().min(5).max(50000).required(),
    recipientId: Joi.string().custom(validObjectId).required(),
  })
  .required();
