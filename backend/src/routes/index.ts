import { Router } from "express";
import { specialityRouter } from "../module/specialty/specialty.route";
import { authRouter } from "../module/auth/auth.route";

const router = Router();


router.use("/specialties", specialityRouter);
router.use("/auth", authRouter);


export const indexRoutes = router;