import { Router } from "express";
import { userController } from "./user.controller";
import { validateRequest } from "../../middleware/validateRequest";
import { userValidation } from "./user.validation";
import { checkAuth } from "../../middleware/checkAuth";
import { Role } from "../../generated/prisma/enums";

const router = Router();

router.post(
  "/create-doctor",
  checkAuth(Role.ADMIN, Role.SUPER_ADMIN),
  validateRequest(userValidation.createDoctorZodObject),
  userController.createDoctor,
);

router.post(
  "/create-admin",
  checkAuth(Role.SUPER_ADMIN),
  validateRequest(userValidation.createAdminZodObject),
  userController.createAdmin,
);


export const userRouter = router;
