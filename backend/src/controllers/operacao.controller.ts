import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { OperacaoService } from "../services/operacao.service";
import {
  createOperacaoSchema,
  updateOperacaoSchema,
} from "../schemas/finance.schemas";
import { handleControllerError, parsePositiveInt } from "../utils/errors";

export class OperacaoController {
  private operacaoService: OperacaoService;

  constructor() {
    this.operacaoService = new OperacaoService();
  }

  async criar(req: AuthRequest, res: Response) {
    try {
      const parsed = createOperacaoSchema.parse(req.body);
      const userId = req.userId!;

      const operacao = await this.operacaoService.criarOperacao({
        userId,
        title: parsed.title,
        descricao: parsed.descricao,
        valor: parsed.valor,
        tipo: parsed.tipo,
        status: parsed.status,
        carteiraId: parsed.carteiraId,
        categoriaId: parsed.categoriaId,
        data: parsed.data ? new Date(parsed.data) : new Date(),
      });

      return res.status(201).json(operacao);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao criar operação");
    }
  }

  async listarTodas(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId!;
      const carteiraId = req.query.carteiraId
        ? parsePositiveInt(req.query.carteiraId, "carteiraId")
        : undefined;
      const categoriaId = req.query.categoriaId
        ? parsePositiveInt(req.query.categoriaId, "categoriaId")
        : undefined;
      const tipo =
        typeof req.query.tipo === "string" &&
        (req.query.tipo === "receita" || req.query.tipo === "despesa")
          ? req.query.tipo
          : undefined;
      const status =
        typeof req.query.status === "string" &&
        (req.query.status === "concluida" ||
          req.query.status === "pendente" ||
          req.query.status === "pending")
          ? req.query.status === "pending"
            ? "pendente"
            : req.query.status
          : undefined;

      const operacoes = await this.operacaoService.obterTodasDoUsuario(userId, {
        carteiraId,
        categoriaId,
        tipo,
        status,
      });

      return res.json(operacoes);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao listar operações");
    }
  }

  async obter(req: AuthRequest, res: Response) {
    try {
      const carteiraId = parsePositiveInt(
        req.params.carteiraId,
        "ID da carteira"
      );
      const userId = req.userId!;
      const operacoes = await this.operacaoService.obterOperacoesCarteira(
        carteiraId,
        userId
      );
      return res.json(operacoes);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao buscar operações");
    }
  }

  async atualizar(req: AuthRequest, res: Response) {
    try {
      const id = parsePositiveInt(req.params.id, "ID da operação");
      const userId = req.userId!;
      const parsed = updateOperacaoSchema.parse(req.body);

      const operacao = await this.operacaoService.atualizarOperacao(id, userId, {
        ...parsed,
        data: parsed.data ? new Date(parsed.data) : undefined,
      });

      return res.json(operacao);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao atualizar operação");
    }
  }

  async confirmar(req: AuthRequest, res: Response) {
    try {
      const id = parsePositiveInt(req.params.id, "ID da operação");
      const userId = req.userId!;
      const operacao = await this.operacaoService.confirmarOperacao(id, userId);
      return res.json(operacao);
    } catch (error) {
      return handleControllerError(
        res,
        error,
        "Erro ao confirmar movimento pendente"
      );
    }
  }

  async deletar(req: AuthRequest, res: Response) {
    try {
      const id = parsePositiveInt(req.params.id, "ID da operação");
      const userId = req.userId!;
      await this.operacaoService.deletarOperacao(id, userId);
      return res.json({ message: "Operação deletada com sucesso" });
    } catch (error) {
      return handleControllerError(res, error, "Erro ao deletar operação");
    }
  }
}
