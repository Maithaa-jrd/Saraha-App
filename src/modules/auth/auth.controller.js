import { Router } from "express";
import * as registrationService from "./service/registration.service.js";
import * as loginService from "./service/login.service.js";
import { validation } from "../../middleware/validation.middleware.js";
import * as validators from "./auth.validation.js";
const router = Router();

router.post(
  "/signup",
  validation(validators.signup),
  registrationService.signup
);
router.patch("/confirm-email", registrationService.confirmEmail);
router.post("/login", validation(validators.login), loginService.login);
router.patch(
  "/forgetPassword",

  validation(validators.forgotPassword),
  loginService.forgotPassword
);
router.post(
  "/resetPassword/:token",

  validation(validators.resetPassword),
  loginService.resetPassword
);
router.post(
  "/signupOtp",
  validation(validators.signup),
  registrationService.signupOTP
);
router.patch("/verifyOtp", registrationService.verifyOTP);
export default router;
