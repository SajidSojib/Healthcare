import { Request, Response } from "express";
import { specialityService } from "./speciality.service";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";


const createspeciality = catchAsync(
  async (req: Request, res: Response) => {
    const payload = {...req.body, icon: req.file?.path};
    const result = await specialityService.createspeciality(payload);

    sendResponse(res, {
      httpStatusCode: 201,
      success: true,
      message: "speciality created successfully",
      data: result,
    });
  }
);


const getAllspecialities = catchAsync(
    async (req: Request, res: Response) => {
        const result = await specialityService.getAllspecialities();

        sendResponse(res, {
            httpStatusCode: 200,
            success: true,
            message: "specialities retrieved successfully",
            data: result,
        });
    }
);


const deletespeciality = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await specialityService.deletespeciality(id as string);

    sendResponse(res, {
      httpStatusCode: 200,
      success: true,
      message: "speciality deleted successfully",
      data: result,
    });
  }
);


export const specialityController = {
  createspeciality,
  getAllspecialities,
  deletespeciality,
};
