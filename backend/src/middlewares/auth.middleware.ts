import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/helpers";

/**
 * Simple session-based authentication middleware
 * No JWT - just checking if userId exists in session
 */
export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const session = req.headers["x-user-id"]; // Simple header-based session

  if (!session) {
    throw new AppError("Authentication required", 401);
  }

  (req as any).userId = session;
  next();
};
