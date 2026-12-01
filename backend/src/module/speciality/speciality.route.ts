import { Router } from "express";
import { specialityController } from "./speciality.controller";
import { checkAuth } from "../../middleware/checkAuth";
import { Role } from "../../generated/prisma/enums";

const router = Router();


router.post("/", checkAuth(Role.ADMIN, Role.SUPER_ADMIN), specialityController.createspeciality )
router.get("/", specialityController.getAllspecialities )
router.delete("/:id", checkAuth(Role.ADMIN, Role.SUPER_ADMIN), specialityController.deletespeciality )


export const specialityRouter = router;