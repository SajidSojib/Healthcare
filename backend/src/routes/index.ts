import { Router } from "express";
import { specialityRouter } from "../module/specialty/specialty.route";

const router = Router();


router.use("/specialties", specialityRouter);


export const indexRoutes = router;