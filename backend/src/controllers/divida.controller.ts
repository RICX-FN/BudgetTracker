import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { DividaService } from "../services/divida.service";
import {
  createDividaSchema,
  quitarDividaSchema,
  updateDividaSchema,
} from "../schemas/finance.schemas";
import { handleControllerError, parsePositiveInt } from "../utils/errors";

export class DividaController {
  private dividaService: DividaService;

  constructor() {
    this.dividaService = new DividaService();
  }

  async criar(req: AuthRequest, res: Response) {
    try {
      const parsed = createDividaSchema.parse(req.body);
      const userId = req.userId!;

      const divida = await this.dividaService.criarDivida({
        devedor: parsed.devedor,
        descricao: parsed.descricao,
        valor: parsed.valor,
        tipo: parsed.tipo,
        carteiraId: parsed.carteiraId,
        userId,
        dataVencimento: parsed.dataVencimento
          ? new Date(parsed.dataVencimento)
          : null,
      });

      return res.status(201).json(divida);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao registrar dívida");
    }
  }

  async listar(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId!;
      const carteiraId = req.query.carteiraId
        ? parsePositiveInt(req.query.carteiraId, "carteiraId")
        : undefined;
      const status =
        typeof req.query.status === "string" ? req.query.status : undefined;
      const tipo =
        typeof req.query.tipo === "string" ? req.query.tipo : undefined;

      const dividas = await this.dividaService.listarDividas(userId, {
        carteiraId,
        status,
        tipo,
      });
      return res.json(dividas);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao listar dívidas");
    }
  }

  async atualizar(req: AuthRequest, res: Response) {
    try {
      const id = parsePositiveInt(req.params.id, "ID da dívida");
      const userId = req.userId!;
      const parsed = updateDividaSchema.parse(req.body);

      const divida = await this.dividaService.atualizarDivida(id, userId, {
        ...parsed,
        dataVencimento:
          parsed.dataVencimento === undefined
            ? undefined
            : parsed.dataVencimento
              ? new Date(parsed.dataVencimento)
              : null,
      });

      return res.json(divida);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao atualizar dívida");
    }
  }

  async quitar(req: AuthRequest, res: Response) {
    try {
      const id = parsePositiveInt(req.params.id, "ID da dívida");
      const userId = req.userId!;
      const parsed = quitarDividaSchema.parse(req.body ?? {});

      const divida = await this.dividaService.quitarDivida(
        id,
        userId,
        parsed.status,
        parsed.atualizarSaldo
      );
      return res.json(divida);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao atualizar status da dívida");
    }
  }

  async deletar(req: AuthRequest, res: Response) {
    try {
      const id = parsePositiveInt(req.params.id, "ID da dívida");
      const userId = req.userId!;
      await this.dividaService.deletarDivida(id, userId);
      return res.json({ message: "Dívida removida com sucesso" });
    } catch (error) {
      return handleControllerError(res, error, "Erro ao remover dívida");
    }
  }
}
