import type { Request, Response } from "express";

export const getHealth = (_request: Request, response: Response) => {
  response.json({
    status: "ok",
    service: "in-one-touch-backend",
    timestamp: new Date().toISOString()
  });
};
