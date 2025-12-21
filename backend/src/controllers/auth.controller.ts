import { Request, Response } from "express";
import { AuthService } from "../services/auth.service";
import { registerSchema, loginSchema } from "../schemas/auth.schemas";

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  async register(req: Request, res: Response) {
    try {
      const data = registerSchema.parse(req.body);
      const result = await this.authService.register(data);

      res.status(201).json({
        message: "Usuário cadastrado com sucesso",
        data: result,
      });
    } catch (error: any) {
      res.status(400).json({
        message: error.message || "Erro ao cadastrar usuário",
      });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const data = loginSchema.parse(req.body);
      const result = await this.authService.login(data);

      res.status(200).json({
        message: "Login realizado com sucesso",
        data: result,
      });
    } catch (error: any) {
      res.status(400).json({
        message: error.message || "Erro ao fazer login",
      });
    }
  }

  async getProfile(req: any, res:Response) {
    try {
        const userId = req.userId;
        const profile = await this.authService.getProfile(userId);

        res.status(200).json({
            message: "Perfil recuperado com sucesso",
            data: profile,
        });
    } catch (error: any) {
        res.status(400).json({
            message: error.message || "Erro ao buscar perfil",
        });
    }
  }
}