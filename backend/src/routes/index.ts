import { Router } from "express";
import { specialityRouter } from "../module/speciality/speciality.route";
import { authRouter } from "../module/auth/auth.route";
import { userRoutes } from "../module/user/user.route";

const router = Router();


router.use("/specialities", specialityRouter);
router.use("/auth", authRouter);
router.use("/users", userRoutes);


export const indexRoutes = router;