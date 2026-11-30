import { Request, Response, NextFunction } from "express";
import z from "zod";

export const validateRequest = (zodObject: z.ZodObject) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const parseRequest = zodObject.safeParse(req.body);

    if( !parseRequest.success ){
        next(parseRequest.error);
    }

    req.body = parseRequest.data;
    next();
  };
}