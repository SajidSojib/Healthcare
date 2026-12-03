import { Request, Response, NextFunction } from "express";
import z from "zod";

export const validateRequest = (zodObject: z.ZodObject) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if(req.body.data) {
      req.body = JSON.parse(req.body.data);
    }
    const parseRequest = zodObject.safeParse(req.body);

    if( !parseRequest.success ){
      return next(parseRequest.error);
    }

    req.body = parseRequest.data;
    next();
  };
}