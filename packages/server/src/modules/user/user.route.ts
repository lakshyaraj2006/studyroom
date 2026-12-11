import { Router } from "express";
import passport from "passport";
import { checkAuth } from "@/core/middlewares";
import { userController } from "./user.controller";

const router = Router();

// Registration & Session Management
router.post("/", userController.createUser);
router.post("/login", userController.loginUser);
router.post("/logout", checkAuth, userController.logoutUser);
router.post("/refresh", userController.rotateAccessAndRefreshTokens);

// Email Verification & Email Update
router.post("/email/verify", userController.verifyEmail);
router.post("/email/resend-verification", userController.resendVerificationCode);
router.patch("/me/email", checkAuth, userController.changeEmail);

// Password Recovery
router.post("/password/forgot", userController.forgotPassword);
router.post("/password/reset", userController.forgotPasswordReset);

// Google OAuth
router.get(
    "/google",
    passport.authenticate("google", {
        scope: ["profile", "email"],
        session: false,
    })
);
router.get("/google/callback", userController.googleCallback);

export { router as userRouter };
