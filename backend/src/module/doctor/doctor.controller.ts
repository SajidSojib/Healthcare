import { Request, Response } from "express";
import status from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { doctorService } from "./doctor.service";
import { IQueryParams } from "../../interface/query.interface";

const getAllDoctors = catchAsync(async (req: Request, res: Response) => {
    const doctors = await doctorService.getAllDoctors(req.query as IQueryParams);
    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Doctors retrieved successfully",
        data: doctors.data,
        meta: doctors.meta
    })
})


export const doctorController = {
    getAllDoctors
}