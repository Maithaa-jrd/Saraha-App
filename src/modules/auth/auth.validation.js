import joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";

export const signup = joi.object({
  username: generalFields.username.required(),
  email: generalFields.email.required(),
  password: generalFields.password.required(),
  confirmationPassword: generalFields.confirmationPassword
    .valid(joi.ref("password"))
    .required(),
  phone: generalFields.phone.required(),
});

export const login = joi
  .object()
  .keys({
    email: generalFields.email.required(),
    password: generalFields.password.required(),
  })
  .required()
  .options({ allowUnknown: false });

export const forgotPassword = joi
  .object()
  .keys({
    email: generalFields.email.required(),
  })
  .required();
export const resetPassword = joi
  .object({
    password: generalFields.password.required(),
    confirmPassword: generalFields.confirmationPassword
      .valid(joi.ref("password"))
      .required(),
  })
  .unknown(true)
  .required();
export const resetPasswordParams = joi.object({
  token: joi.string().required(),
});
