import { User } from "../models/User.model";
import { hashPassword, comparePassword } from "../utils/password.util";
import { AppError } from "../utils/helpers";

export class AuthService {
  async register(username: string, password: string, email: string) {
    // Check if user exists
    const existingUser = await User.findOne({
      $or: [{ username }, { email }],
    });

    if (existingUser) {
      throw new AppError("Username or email already exists", 400);
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await User.create({
      username,
      password: hashedPassword,
      email,
    });

    return {
      id: user._id,
      username: user.username,
      email: user.email,
    };
  }

  async login(username: string, password: string) {
    // Find user
    const user = await User.findOne({ username });

    if (!user) {
      throw new AppError("Invalid credentials", 401);
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      throw new AppError("Invalid credentials", 401);
    }

    return {
      id: user._id,
      username: user.username,
      email: user.email,
    };
  }

  async getUserById(userId: string) {
    const user = await User.findById(userId).select("-password");

    if (!user) {
      throw new AppError("User not found", 404);
    }

    return user;
  }
}

export const authService = new AuthService();
