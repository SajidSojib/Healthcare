import { Router } from "express";
import { userController } from "./user.controller";
import { validateRequest } from "../../middleware/validateRequest";
import { createDoctorZodObject } from "./user.validation";

const router = Router();

router.post("/create-doctor", validateRequest(createDoctorZodObject), userController.createDoctor);

export const userRouter = router;