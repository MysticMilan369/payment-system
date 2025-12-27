import { Request, Response, NextFunction } from "express";
import { authService } from "../services/auth.service";
import { asyncHandler } from "../utils/helpers";

// Extend Express Request type to include session
declare module "express-serve-static-core" {
  interface Request {
    session?: any;
    userId?: string;
  }
}

export class AuthController {
  register = asyncHandler(async (req: Request, res: Response) => {
    const { username, password, email } = req.body;

    const user = await authService.register(username, password, email);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const { username, password } = req.body;

    const user = await authService.login(username, password);

    // Store user in session (simple approach without JWT)
    (req as any).session = { userId: user.id };

    res.json({
      success: true,
      message: "Login successful",
      data: user,
    });
  });

  logout = asyncHandler(async (req: Request, res: Response) => {
    req.session = null;

    res.json({
      success: true,
      message: "Logout successful",
    });
  });

  getCurrentUser = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).userId;

    const user = await authService.getUserById(userId);

    res.json({
      success: true,
      data: user,
    });
  });
}

export const authController = new AuthController();
