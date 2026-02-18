import express from "express";
import { validate } from "../middleware/validate.js";
import { isAuth } from "../middleware/isAuth.js";
import { checkPermission } from "../middleware/checkPermission.js";
import { login, refreshToken, logout, register, confirmEmail, forgotPassword, resetPassword, verifyResetToken } from "../controllers/authController.js";
import { loginValidator, refreshTokenValidator, registerValidator, forgotPasswordValidator, resetPasswordValidator } from "../validadators/authValidator.js";
const router = express.Router();

router.post("/login", loginValidator, validate, login);
router.post("/register", isAuth, checkPermission("users.create"), registerValidator, validate, register);
router.get("/confirm-email", confirmEmail);
router.post("/forgot-password", forgotPasswordValidator, validate, forgotPassword);
router.post("/reset-password", resetPasswordValidator, validate, resetPassword);
router.get("/verify-reset-token", verifyResetToken);
router.post("/refresh-token", refreshTokenValidator, validate, refreshToken);
router.post("/logout", logout);

export default router;
