/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextFunction, Request, Response } from "express";
import { envConfig } from "../config";
import status from "http-status";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const globalErrorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
    if(envConfig.NODE_ENV === "development") {
        console.error("Error from global error handler: ", err);
    }

    const statusCode: number = err.statusCode || status.INTERNAL_SERVER_ERROR;
    const message: string = "Internal Server Error";

    res.status(statusCode).json({
        success: false,
        message,
        error: err.message,
    });
}