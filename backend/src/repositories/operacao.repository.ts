import { prisma } from "../utils/prisma";

export class OperacaoRepository {
  async create(
    title: string,
    descricao: string,
    valor: number,
    tipo: string,
    carteiraId: number,
    data: Date = new Date(),
    categoriaId?: number | null,
    status: string = "concluida"
  ) {
    return await prisma.operacao.create({
      data: {
        title,
        descricao,
        valor,
        tipo,
        status,
        carteiraId,
        categoriaId: categoriaId ?? null,
        data,
        dataEfetivacao: status === "concluida" ? new Date() : null,
      },
      include: {
        categoria: true,
      },
    });
  }

  async findByCarteiraId(carteiraId: number) {
    return await prisma.operacao.findMany({
      where: { carteiraId },
      include: {
        categoria: true,
      },
      orderBy: { data: "desc" },
    });
  }

  async findByUserId(
    userId: number,
    filters?: {
      carteiraId?: number;
      categoriaId?: number;
      tipo?: string;
      status?: string;
    }
  ) {
    return await prisma.operacao.findMany({
      where: {
        carteira: { userId },
        ...(filters?.carteiraId ? { carteiraId: filters.carteiraId } : {}),
        ...(filters?.categoriaId ? { categoriaId: filters.categoriaId } : {}),
        ...(filters?.tipo ? { tipo: filters.tipo } : {}),
        ...(filters?.status ? { status: filters.status } : {}),
      },
      include: {
        categoria: true,
        carteira: {
          select: { id: true, nome_carteira: true, cor: true },
        },
      },
      orderBy: { data: "desc" },
    });
  }

  async findById(id: number) {
    return await prisma.operacao.findUnique({
      where: { id },
      include: {
        categoria: true,
        carteira: true,
      },
    });
  }

  async update(
    id: number,
    data: {
      title?: string;
      descricao?: string;
      valor?: number;
      tipo?: string;
      categoriaId?: number | null;
      data?: Date;
    }
  ) {
    return await prisma.operacao.update({
      where: { id },
      data,
      include: {
        categoria: true,
      },
    });
  }

  async delete(id: number) {
    return await prisma.operacao.delete({
      where: { id },
    });
  }
}
