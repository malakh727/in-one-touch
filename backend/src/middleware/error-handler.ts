import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../lib/http-error";

export const errorHandler = (
  error: Error,
  _request: Request,
  response: Response,
  _next: NextFunction
) => {
  if (error instanceof HttpError) {
    response.status(error.statusCode).json({ message: error.message });
    return;
  }

  response.status(500).json({
    message: "Internal server error"
  });
};
