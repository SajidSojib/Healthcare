import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { authService } from "./auth.service";
import { sendResponse } from "../../utils/sendResponse";

const registerPatient = catchAsync(async (req: Request, res: Response) => {
    const {headers, response, patient} = await authService.registerPatient(req.body);
    headers.getSetCookie().forEach((cookie) => {
      res.append("Set-Cookie", cookie);
    });
    sendResponse(res, {
      httpStatusCode: 201,
      success: true,
      message: "Patient registered successfully",
      data: { ...response, patient },
    });
})


const loginUser = catchAsync(async (req: Request, res: Response) => {
    const result = await authService.loginUser(req.body);
    sendResponse(res, {
        httpStatusCode: 200,
        success: true,
        message: "User logged in successfully",
        data: result
    })
})


export const authController = {
    registerPatient,
    loginUser
}