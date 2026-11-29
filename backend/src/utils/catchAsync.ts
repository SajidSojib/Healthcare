import { NextFunction, Request, RequestHandler, Response } from "express";

export const catchAsync = (fn: RequestHandler) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
        await fn(req, res, next);
    } catch (error) {
      console.log(error);
      return res.status(500).json({
        success: false,
        message: "Failed to delete Speciality",
        error: error instanceof Error ? error.message : "unknown error",
      });
    }
  };
};
