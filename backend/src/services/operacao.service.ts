import { prisma } from "../utils/prisma";
import { OperacaoRepository } from "../repositories/operacao.repository";
import { CarteiraRepository } from "../repositories/carteira.repository";
import { CategoriaRepository } from "../repositories/categoria.repository";
import { AppError } from "../utils/errors";

function formatOperacao(op: any) {
  return {
    ...op,
    valor: Number(op.valor),
  };
}

export class OperacaoService {
  private operacaoRepository: OperacaoRepository;
  private carteiraRepository: CarteiraRepository;
  private categoriaRepository: CategoriaRepository;

  constructor() {
    this.operacaoRepository = new OperacaoRepository();
    this.carteiraRepository = new CarteiraRepository();
    this.categoriaRepository = new CategoriaRepository();
  }

  private async validateCategoriaOwnership(
    categoriaId: number | null | undefined,
    userId: number
  ) {
    if (!categoriaId) return null;
    const categoria = await this.categoriaRepository.findById(categoriaId);
    if (!categoria) {
      throw new AppError("Categoria não encontrada", 404);
    }
    if (categoria.userId !== userId) {
      throw new AppError("Acesso negado a esta categoria", 403);
    }
    return categoria;
  }

  async criarOperacao(params: {
    userId: number;
    title: string;
    descricao: string;
    valor: number;
    tipo: "receita" | "despesa";
    status?: "concluida" | "pendente";
    carteiraId: number;
    categoriaId?: number | null;
    data?: Date;
  }) {
    const {
      userId,
      title,
      descricao,
      valor,
      tipo,
      status = "concluida",
      carteiraId,
      categoriaId,
      data = new Date(),
    } = params;

    const carteira = await this.carteiraRepository.findById(carteiraId);
    if (!carteira) {
      throw new AppError("Carteira não encontrada", 404);
    }
    if (carteira.userId !== userId) {
      throw new AppError("Acesso negado a esta carteira", 403);
    }

    await this.validateCategoriaOwnership(categoriaId, userId);

    const operacao = await prisma.$transaction(async (tx) => {
      const created = await tx.operacao.create({
        data: {
          title,
          descricao: descricao || title,
          valor,
          tipo,
          status,
          carteiraId,
          categoriaId: categoriaId ?? null,
          data,
          dataEfetivacao: status === "concluida" ? new Date() : null,
        },
        include: { categoria: true },
      });

      // Apenas movimentos já refletidos ("concluida") alteram o saldo da conta
      if (status === "concluida") {
        const delta = tipo === "receita" ? valor : -valor;
        const novoSaldo = Number(carteira.saldo) + delta;

        await tx.carteira.update({
          where: { id: carteiraId },
          data: { saldo: novoSaldo },
        });
      }

      return created;
    });

    return formatOperacao(operacao);
  }

  async obterOperacoesCarteira(carteiraId: number, userId: number) {
    const carteira = await this.carteiraRepository.findById(carteiraId);
    if (!carteira) {
      throw new AppError("Carteira não encontrada", 404);
    }
    if (carteira.userId !== userId) {
      throw new AppError("Acesso negado a esta carteira", 403);
    }

    const operacoes = await this.operacaoRepository.findByCarteiraId(carteiraId);
    return operacoes.map(formatOperacao);
  }

  async obterTodasDoUsuario(
    userId: number,
    filters?: {
      carteiraId?: number;
      categoriaId?: number;
      tipo?: string;
      status?: string;
    }
  ) {
    const operacoes = await this.operacaoRepository.findByUserId(userId, filters);
    return operacoes.map(formatOperacao);
  }

  async atualizarOperacao(
    id: number,
    userId: number,
    data: {
      title?: string;
      descricao?: string;
      valor?: number;
      tipo?: "receita" | "despesa";
      status?: "concluida" | "pendente";
      categoriaId?: number | null;
      data?: Date;
    }
  ) {
    const existing = await this.operacaoRepository.findById(id);
    if (!existing) {
      throw new AppError("Operação não encontrada", 404);
    }
    if (existing.carteira.userId !== userId) {
      throw new AppError("Acesso negado a esta operação", 403);
    }

    if (data.categoriaId !== undefined) {
      await this.validateCategoriaOwnership(data.categoriaId, userId);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const oldStatus = existing.status ?? "concluida";
      const oldSigned =
        oldStatus === "concluida"
          ? existing.tipo === "receita"
            ? Number(existing.valor)
            : -Number(existing.valor)
          : 0;

      const newStatus = data.status ?? oldStatus;
      const newTipo = data.tipo ?? existing.tipo;
      const newValor = data.valor ?? Number(existing.valor);
      const newSigned =
        newStatus === "concluida"
          ? newTipo === "receita"
            ? newValor
            : -newValor
          : 0;

      const saldoDiff = newSigned - oldSigned;

      const updatedOp = await tx.operacao.update({
        where: { id },
        data: {
          ...(data.title !== undefined ? { title: data.title } : {}),
          ...(data.descricao !== undefined ? { descricao: data.descricao } : {}),
          ...(data.valor !== undefined ? { valor: data.valor } : {}),
          ...(data.tipo !== undefined ? { tipo: data.tipo } : {}),
          ...(data.status !== undefined
            ? {
                status: data.status,
                dataEfetivacao:
                  data.status === "concluida" ? new Date() : null,
              }
            : {}),
          ...(data.categoriaId !== undefined
            ? { categoriaId: data.categoriaId }
            : {}),
          ...(data.data !== undefined ? { data: data.data } : {}),
        },
        include: { categoria: true },
      });

      if (saldoDiff !== 0) {
        await tx.carteira.update({
          where: { id: existing.carteiraId },
          data: {
            saldo: Number(existing.carteira.saldo) + saldoDiff,
          },
        });
      }

      return updatedOp;
    });

    return formatOperacao(updated);
  }

  async confirmarOperacao(id: number, userId: number) {
    const existing = await this.operacaoRepository.findById(id);
    if (!existing) {
      throw new AppError("Operação não encontrada", 404);
    }
    if (existing.carteira.userId !== userId) {
      throw new AppError("Acesso negado a esta operação", 403);
    }
    if (existing.status === "concluida") {
      return formatOperacao(existing);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updatedOp = await tx.operacao.update({
        where: { id },
        data: {
          status: "concluida",
          dataEfetivacao: new Date(),
        },
        include: { categoria: true },
      });

      const delta =
        existing.tipo === "receita"
          ? Number(existing.valor)
          : -Number(existing.valor);

      await tx.carteira.update({
        where: { id: existing.carteiraId },
        data: {
          saldo: Number(existing.carteira.saldo) + delta,
        },
      });

      return updatedOp;
    });

    return formatOperacao(updated);
  }

  async deletarOperacao(id: number, userId: number) {
    const operacao = await this.operacaoRepository.findById(id);
    if (!operacao) {
      throw new AppError("Operação não encontrada", 404);
    }
    if (operacao.carteira.userId !== userId) {
      throw new AppError("Acesso negado a esta operação", 403);
    }

    await prisma.$transaction(async (tx) => {
      if (operacao.status !== "pendente") {
        const novoSaldo =
          operacao.tipo === "receita"
            ? Number(operacao.carteira.saldo) - Number(operacao.valor)
            : Number(operacao.carteira.saldo) + Number(operacao.valor);

        await tx.carteira.update({
          where: { id: operacao.carteiraId },
          data: { saldo: novoSaldo },
        });
      }

      await tx.operacao.delete({ where: { id } });
    });
  }
}
