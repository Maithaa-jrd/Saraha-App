import joi from "joi";
import { Types } from "mongoose";
export const validObjectId = (value, helper) => {
  return Types.ObjectId.isValid(value)
    ? true
    : helper.message("invalid object id");
};

export const generalFields = {
  username: joi
    .string()
    .alphanum()
    .case("upper")
    .min(2)
    .max(20)

    .messages({
      "string.empty": "Username cannot be empty.",
      "string.min": "Username must be at least 2 characters long.",
      "string.max": "Username must be at most 20 characters long.",
      "any.required": " username is required.",
    }),
  email: joi.string().email({
    maxDomainSegments: 2,
    maxDomainSegments: 3,
    tlds: { allow: ["com", "net", "edu"] },
  }),
  password: joi
    .string()
    .pattern(
      new RegExp(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
      )
    ),
  confirmationPassword: joi.string().valid(joi.ref("password")),
  phone: joi.string().pattern(new RegExp(/^(022|\+2)?01[0125][0-9]{8}$/)),
  id: joi.string().custom(validObjectId).required(),
  "accept-language": joi.string().valid("en", "ar"),
};

export const validation = (schema) => {
  return (req, res, next) => {
    const inputData = {
      ...req.body,
      ...req.query,
      ...req.params,
    };
    if (req.headers["accept-language"]) {
      inputData["accept-language"] = req.headers["accept-language"];
    }
    const validationResult = schema.validate(inputData, {
      abortEarly: false,
    });
    if (validationResult.error) {
      return res.status(400).json({
        message: "validation failed",
        validationResult: validationResult.error.details,
      });
    }
    return next();
  };
};

export const validation_custom = (schema) => {
  return (req, res, next) => {
    const validationErrors = [];
    for (const key of Object.keys(schema)) {
      const validationResult = schema[key].validate(req[key], {
        abortEarly: false,
      });
      if (validationResult.error) {
        validationErrors.push({
          field: key,
          message: validationResult.error.details,
        });
      }
    }
    if (validationErrors.length > 0) {
      return res
        .status(400)
        .json({ message: "validation failed", validationErrors });
    }

    return next();
  };
};
