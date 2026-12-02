import { Router } from "express";
import { authController } from "./auth.controller";
import { Role } from "../../generated/prisma/enums";
import { checkAuth } from "../../middleware/checkAuth";

const router = Router();

router.post("/register", authController.registerPatient);
router.post("/login", authController.loginUser);

router.get(
  "/me",
  checkAuth(Role.ADMIN, Role.SUPER_ADMIN, Role.DOCTOR, Role.PATIENT),
  authController.getMe,
);

router.post(
  "/refresh-tokens",
  authController.getNewTokens,
);

export const authRouter = router;