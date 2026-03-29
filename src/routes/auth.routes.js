import { Router } from "express";
import { 
    registerUser, 
    login, 
    logoutUser, 
    refreshAccessToken, 
    verifyEmail, 
    resendEmailVerification, 
    forgotPasswordRequest, 
    resetForgotPassword, 
    changeCurrentPassword 
} from "../controllers/auth.controllers.js";
import { validate } from "../middlewares/validate.middleware.js";
import { userRegisterValidator, userLoginValidator } from "../validators/index.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
const router = Router();

router.route("/register").post(userRegisterValidator(), validate, registerUser);
router.route("/login").post(userLoginValidator(), validate, login);
router.route("/logout").post(verifyJWT, logoutUser);
router.route("/refresh-access-token").post(refreshAccessToken);
router.route("/verify-email/:verificationToken").get(verifyEmail);
router.route("/resend-email-verification").post(resendEmailVerification);
router.route("/forgot-password-request").post(forgotPasswordRequest);
router.route("/reset-forgot-password/:resetToken").post(resetForgotPassword);
router.route("/change-current-password").post(verifyJWT, changeCurrentPassword);

export default router;