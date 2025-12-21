import { NextFunction, Request, Response } from "express";
import { verifyToken } from "../utils/jwt";

export interface AuthRequest extends Request {
  userId?: number;
}

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Token não fornecido",
      });
    }

    const token = authHeader.substring(7);

    const decoded = verifyToken(token);

    if (!decoded) {
      return res.status(401).json({
        message: "Token invalido ou expirado",
      });
    }

    req.userId = decoded.userId;

    next();
  } catch (error) {
    res.status(401).json({
      message: "Erro ao verificar token",
    });
  }
};
