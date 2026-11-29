import { CategoriaRepository } from "../repositories/categoria.repository";
import { CarteiraRepository } from "../repositories/carteira.repository";
import { AppError } from "../utils/errors";

function formatCategoria(categoria: any, filterCarteiraId?: number) {
  const operacoes = (categoria.operacoes ?? []).filter((op: any) =>
    filterCarteiraId ? op.carteiraId === filterCarteiraId : true
  );

  const operacoesConcluidas = operacoes.filter(
    (op: any) => op.status !== "pendente"
  );

  const totalGasto = operacoesConcluidas
    .filter((op: any) => op.tipo === "despesa")
    .reduce((sum: number, op: any) => sum + Number(op.valor), 0);

  const totalReceitas = operacoesConcluidas
    .filter((op: any) => op.tipo === "receita")
    .reduce((sum: number, op: any) => sum + Number(op.valor), 0);

  const totalPendente = operacoes
    .filter((op: any) => op.status === "pendente" && op.tipo === "despesa")
    .reduce((sum: number, op: any) => sum + Number(op.valor), 0);

  const valorAlocado = Number(categoria.valorAlocado ?? 0);
  const saldoRestante = valorAlocado - totalGasto;
  const percentualUtilizado =
    valorAlocado > 0 ? Math.round((totalGasto / valorAlocado) * 100) : 0;

  return {
    id: categoria.id,
    nome: categoria.nome,
    cor: categoria.cor,
    icone: categoria.icone,
    valorAlocado,
    userId: categoria.userId,
    carteiraId: categoria.carteiraId,
    carteira: categoria.carteira ?? null,
    totalGasto,
    totalReceitas,
    totalPendente,
    saldoRestante,
    percentualUtilizado,
    operacoesCount: operacoes.length,
    createdAt: categoria.createdAt,
    updatedAt: categoria.updatedAt,
  };
}

export class CategoriaService {
  private categoriaRepository: CategoriaRepository;
  private carteiraRepository: CarteiraRepository;

  constructor() {
    this.categoriaRepository = new CategoriaRepository();
    this.carteiraRepository = new CarteiraRepository();
  }

  private async ensureCarteiraOwnership(
    carteiraId: number | null | undefined,
    userId: number
  ) {
    if (!carteiraId) return;
    const carteira = await this.carteiraRepository.findById(carteiraId);
    if (!carteira) {
      throw new AppError("Carteira não encontrada", 404);
    }
    if (carteira.userId !== userId) {
      throw new AppError("Acesso negado a esta carteira", 403);
    }
  }

  private async ensureOwnership(id: number, userId: number) {
    const categoria = await this.categoriaRepository.findById(id);
    if (!categoria) {
      throw new AppError("Categoria não encontrada", 404);
    }
    if (categoria.userId !== userId) {
      throw new AppError("Acesso negado a esta categoria", 403);
    }
    return categoria;
  }

  async criarCategoria(params: {
    nome: string;
    cor: string;
    icone: string;
    valorAlocado: number;
    userId: number;
    carteiraId?: number | null;
  }) {
    await this.ensureCarteiraOwnership(params.carteiraId, params.userId);

    const existingList = await this.categoriaRepository.findByUserId(
      params.userId
    );
    const duplicate = existingList.find(
      (c) =>
        c.nome.trim().toLowerCase() === params.nome.trim().toLowerCase() &&
        (c.carteiraId ?? null) === (params.carteiraId ?? null)
    );
    if (duplicate) {
      throw new AppError(
        `Já existe uma categoria chamada "${params.nome}"`,
        409
      );
    }

    const created = await this.categoriaRepository.create(params);
    return formatCategoria(created, params.carteiraId ?? undefined);
  }

  async listarCategorias(userId: number, carteiraId?: number) {
    if (carteiraId !== undefined) {
      await this.ensureCarteiraOwnership(carteiraId, userId);
    }
    const categorias = await this.categoriaRepository.findByUserId(
      userId,
      carteiraId
    );
    return categorias.map((c) => formatCategoria(c, carteiraId));
  }

  async atualizarCategoria(
    id: number,
    userId: number,
    data: {
      nome?: string;
      cor?: string;
      icone?: string;
      valorAlocado?: number;
      carteiraId?: number | null;
    }
  ) {
    await this.ensureOwnership(id, userId);
    if (data.carteiraId !== undefined) {
      await this.ensureCarteiraOwnership(data.carteiraId, userId);
    }
    const updated = await this.categoriaRepository.update(id, data);
    return formatCategoria(updated);
  }

  async alocarValor(id: number, userId: number, valorAlocado: number) {
    await this.ensureOwnership(id, userId);
    const updated = await this.categoriaRepository.update(id, { valorAlocado });
    return formatCategoria(updated);
  }

  async deletarCategoria(id: number, userId: number) {
    await this.ensureOwnership(id, userId);
    return await this.categoriaRepository.delete(id);
  }
}
