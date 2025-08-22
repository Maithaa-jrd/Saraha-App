import joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";

export const updateProfile = joi
  .object()
  .keys({
    username: generalFields.username,
    DOB: joi.date().less("now"),
    phone: generalFields.phone,
  })
  .required();

export const shareProfile = joi
  .object()
  .keys({
    userId: generalFields.id.required(),
  })
  .required();

export const updatePassword = joi
  .object()
  .keys({
    oldPassword: generalFields.password.required(),
    newPassword: generalFields.password.not(joi.ref("oldPassword")).required(),
    confirmPassword: generalFields.confirmationPassword
      .valid(joi.ref("newPassword"))
      .required(),
  })
  .required();

export const forgetPassword = joi
  .object()
  .keys({
    email: generalFields.email.required(),
  })
  .required();
