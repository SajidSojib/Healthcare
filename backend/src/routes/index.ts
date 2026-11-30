import { Router } from "express";
import { specialityRouter } from "../module/speciality/speciality.route";
import { authRouter } from "../module/auth/auth.route";
import { doctorRouter } from "../module/doctor/doctor.route";
import { userRouter } from "../module/user/user.route";

const router = Router();


router.use("/specialities", specialityRouter);
router.use("/auth", authRouter);
router.use("/users", userRouter);
router.use("/doctors", doctorRouter);


export const indexRoutes = router;