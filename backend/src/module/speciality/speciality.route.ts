import { Router } from "express";
import { specialityController } from "./speciality.controller";

const router = Router();


router.post("/", specialityController.createspeciality )
router.get("/", specialityController.getAllspecialities )
router.delete("/:id", specialityController.deletespeciality )


export const specialityRouter = router;