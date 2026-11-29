import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { CarteiraService } from "../services/carteira.service";
import {
  createCarteiraSchema,
  updateCarteiraSchema,
  updateSaldoSchema,
} from "../schemas/finance.schemas";
import { handleControllerError, parsePositiveInt } from "../utils/errors";

export class CarteiraController {
  private carteiraService: CarteiraService;

  constructor() {
    this.carteiraService = new CarteiraService();
  }

  async criar(req: AuthRequest, res: Response) {
    try {
      const data = createCarteiraSchema.parse(req.body);
      const userId = req.userId!;

      const carteira = await this.carteiraService.criarCarteira(
        data.nome_carteira,
        userId,
        data.cor,
        data.saldo
      );

      return res.status(201).json(carteira);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao criar carteira");
    }
  }

  async obter(req: AuthRequest, res: Response) {
    try {
      const id = parsePositiveInt(req.params.id, "ID da carteira");
      const userId = req.userId!;
      const carteira = await this.carteiraService.obterCarteira(id, userId);
      return res.json(carteira);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao buscar carteira");
    }
  }

  async obterTodasDoUsuario(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId!;
      const carteiras =
        await this.carteiraService.obterCarteirasDoUsuario(userId);
      return res.json(carteiras);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao listar carteiras");
    }
  }

  async atualizar(req: AuthRequest, res: Response) {
    try {
      const id = parsePositiveInt(req.params.id, "ID da carteira");
      const userId = req.userId!;
      const data = updateCarteiraSchema.parse(req.body);

      const carteira = await this.carteiraService.atualizarCarteira(
        id,
        userId,
        data
      );
      return res.json(carteira);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao atualizar carteira");
    }
  }

  async atualizarSaldo(req: AuthRequest, res: Response) {
    try {
      const id = parsePositiveInt(req.params.id, "ID da carteira");
      const userId = req.userId!;
      const { saldo } = updateSaldoSchema.parse(req.body);

      const carteira = await this.carteiraService.atualizarSaldo(
        id,
        userId,
        saldo
      );
      return res.json(carteira);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao atualizar saldo");
    }
  }

  async deletar(req: AuthRequest, res: Response) {
    try {
      const id = parsePositiveInt(req.params.id, "ID da carteira");
      const userId = req.userId!;
      await this.carteiraService.deletarCarteira(id, userId);
      return res.json({ message: "Carteira deletada com sucesso" });
    } catch (error) {
      return handleControllerError(res, error, "Erro ao deletar carteira");
    }
  }
}
