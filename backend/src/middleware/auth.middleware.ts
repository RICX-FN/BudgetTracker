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
        error: "Token não fornecido",
        message: "Token não fornecido",
      });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return res.status(401).json({
        error: "Token inválido ou expirado",
        message: "Token inválido ou expirado",
      });
    }

    req.userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({
      error: "Erro ao verificar token",
      message: "Erro ao verificar token",
    });
  }
};
