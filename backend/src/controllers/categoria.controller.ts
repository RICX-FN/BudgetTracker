import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { CategoriaService } from "../services/categoria.service";
import {
  alocarCategoriaSchema,
  createCategoriaSchema,
  updateCategoriaSchema,
} from "../schemas/finance.schemas";
import { handleControllerError, parsePositiveInt } from "../utils/errors";

export class CategoriaController {
  private categoriaService: CategoriaService;

  constructor() {
    this.categoriaService = new CategoriaService();
  }

  async criar(req: AuthRequest, res: Response) {
    try {
      const parsed = createCategoriaSchema.parse(req.body);
      const userId = req.userId!;

      const categoria = await this.categoriaService.criarCategoria({
        ...parsed,
        userId,
      });

      return res.status(201).json(categoria);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao criar categoria");
    }
  }

  async listar(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId!;
      const carteiraId = req.query.carteiraId
        ? parsePositiveInt(req.query.carteiraId, "carteiraId")
        : undefined;

      const categorias = await this.categoriaService.listarCategorias(
        userId,
        carteiraId
      );
      return res.json(categorias);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao listar categorias");
    }
  }

  async atualizar(req: AuthRequest, res: Response) {
    try {
      const id = parsePositiveInt(req.params.id, "ID da categoria");
      const userId = req.userId!;
      const parsed = updateCategoriaSchema.parse(req.body);

      const categoria = await this.categoriaService.atualizarCategoria(
        id,
        userId,
        parsed
      );
      return res.json(categoria);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao atualizar categoria");
    }
  }

  async alocar(req: AuthRequest, res: Response) {
    try {
      const id = parsePositiveInt(req.params.id, "ID da categoria");
      const userId = req.userId!;
      const { valorAlocado } = alocarCategoriaSchema.parse(req.body);

      const categoria = await this.categoriaService.alocarValor(
        id,
        userId,
        valorAlocado
      );
      return res.json(categoria);
    } catch (error) {
      return handleControllerError(res, error, "Erro ao alocar valor");
    }
  }

  async deletar(req: AuthRequest, res: Response) {
    try {
      const id = parsePositiveInt(req.params.id, "ID da categoria");
      const userId = req.userId!;
      await this.categoriaService.deletarCategoria(id, userId);
      return res.json({ message: "Categoria removida com sucesso" });
    } catch (error) {
      return handleControllerError(res, error, "Erro ao remover categoria");
    }
  }
}
