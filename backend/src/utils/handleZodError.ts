import { ZodError } from "zod";
import { TErrorResponse, TErrorSource } from "../interface/error.interface";
import status from "http-status";

export const handleZodError = (err: ZodError): TErrorResponse => {
  const statusCode: number = status.BAD_REQUEST;
  const message: string = "Zod validation Error";
  const errorSources: TErrorSource[] = [];

  err.issues.forEach((issue) => {
    errorSources.push({
      path: issue.path.join("."),
      message: issue.message,
    });
  });

  return {
    statusCode,
    success: false,
    message,
    errorSources
  }
};
