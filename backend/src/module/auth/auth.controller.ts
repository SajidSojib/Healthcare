import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { authService } from "./auth.service";
import { sendResponse } from "../../utils/sendResponse";

const registerPatient = catchAsync(async (req: Request, res: Response) => {
    const result = await authService.registerPatient(req.body);
    sendResponse(res, {
        httpStatusCode: 201,
        success: true,
        message: "Patient registered successfully",
        data: result
    })
})


export const authController = {
    registerPatient
}