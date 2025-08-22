import jwt from "jsonwebtoken";
import userModel from "../DB/models/user.model.js";
import { asyncHandler } from "../utils/error/error.js";
export const userRoles = {
  user: "user",
  admin: "admin",
};
export const authentication = () => {
  return asyncHandler(async (req, res, next) => {
    const { authorization } = req.headers;

    if (!authorization) {
      return next(new Error(`No token provide`, { cause: 401 }));
    }

    const [bearer, token] = authorization.split(" ") || [];
    if (!token || !bearer) {
      return next(new Error(`No token component`, { cause: 401 }));
    }
    let signature = undefined;
    switch (bearer) {
      case "Bearer":
        signature = process.env.TOKEN_SIGNATURE;
        break;
      case "admin":
        signature = process.env.ADMIN_TOKEN_SIGNATURE;
        break;

      default:
        break;
    }

    const decoded = jwt.verify(token, signature);
    if (!decoded?.id) {
      return next(new Error(`In valid token`, { cause: 401 }));
    }
    const user = await userModel.findById(decoded.id);
    if (!user) {
      return next(new Error(`User not found`, { cause: 401 }));
    }

    if (
      user.changePasswordTime &&
      user.changePasswordTime.getTime() >= decoded.iat * 1000
    ) {
      return next(
        new Error("Password Changed, please login again", { cause: 400 })
      );
    }
    req.user = user;
    return next();
  });
};
export const authorization = (accessRoles = []) => {
  return asyncHandler(async (req, res, next) => {
    if (!accessRoles.includes(req.user.role)) {
      return next(new Error(`Un Authorized`, { cause: 403 }));
    }

    return next();
  });
};
