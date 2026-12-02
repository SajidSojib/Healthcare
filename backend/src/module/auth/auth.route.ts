import { Router } from "express";
import { authController } from "./auth.controller";
import { checkAuth } from "../../middleware/checkAuth";

const router = Router();

router.post("/register", authController.registerPatient);
router.post("/login", authController.loginUser);

router.get(
  "/me",
  checkAuth(),
  authController.getMe,
);

router.post(
  "/refresh-tokens",
  authController.getNewTokens,
);

router.post(
  "/change-password",
  checkAuth(),
  authController.changePassword,
);

router.post(
  "/logout",
  checkAuth(),
  authController.looutUser,
);

export const authRouter = router;