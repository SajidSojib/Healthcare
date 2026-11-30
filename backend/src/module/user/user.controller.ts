import { catchAsync } from "../../utils/catchAsync";
import { Request, Response } from "express";
import { userService } from "./user.service";
import { sendResponse } from "../../utils/sendResponse";
import status from "http-status";

const createDoctor = catchAsync (async (req: Request, res: Response) => {
    const doctor = await userService.createDoctor(req.body);
    sendResponse(res, {
        httpStatusCode: status.CREATED,
        success: true,
        message: "Doctor created successfully",
        data: doctor
    })
})


export const userController = {
    createDoctor
}