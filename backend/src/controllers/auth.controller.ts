import { Request, Response } from "express";
import { AuthService } from "../services/auth.service";
import { registerSchema, loginSchema } from "../schemas/auth.schemas";
import { AuthRequest } from "../middleware/auth.middleware";
import { handleControllerError } from "../utils/errors";

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  async register(req: Request, res: Response) {
    try {
      const data = registerSchema.parse(req.body);
      const result = await this.authService.register(data);
      return res.status(201).json(result);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao cadastrar usuário");
    }
  }

  async login(req: Request, res: Response) {
    try {
      const data = loginSchema.parse(req.body);
      const result = await this.authService.login(data);
      return res.status(200).json(result);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao fazer login");
    }
  }

  async getProfile(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId!;
      const profile = await this.authService.getProfile(userId);
      return res.status(200).json({
        message: "Perfil recuperado com sucesso",
        data: profile,
      });
    } catch (error) {
      return handleControllerError(res, error, "Erro ao buscar perfil");
    }
  }
}
