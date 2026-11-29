import { prisma } from "../utils/prisma";

export class CategoriaRepository {
  async create(data: {
    nome: string;
    cor: string;
    icone: string;
    valorAlocado: number;
    userId: number;
    carteiraId?: number | null;
  }) {
    return await prisma.categoria.create({
      data: {
        nome: data.nome,
        cor: data.cor,
        icone: data.icone,
        valorAlocado: data.valorAlocado,
        userId: data.userId,
        carteiraId: data.carteiraId ?? null,
      },
      include: {
        carteira: { select: { id: true, nome_carteira: true, cor: true } },
        operacoes: {
          select: {
            id: true,
            valor: true,
            tipo: true,
            status: true,
            carteiraId: true,
          },
        },
      },
    });
  }

  async findByUserId(userId: number, carteiraId?: number) {
    return await prisma.categoria.findMany({
      where: {
        userId,
        ...(carteiraId !== undefined
          ? { OR: [{ carteiraId }, { carteiraId: null }] }
          : {}),
      },
      include: {
        carteira: { select: { id: true, nome_carteira: true, cor: true } },
        operacoes: {
          select: {
            id: true,
            valor: true,
            tipo: true,
            status: true,
            carteiraId: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });
  }

  async findById(id: number) {
    return await prisma.categoria.findUnique({
      where: { id },
      include: {
        carteira: { select: { id: true, nome_carteira: true, cor: true } },
        operacoes: {
          select: {
            id: true,
            valor: true,
            tipo: true,
            status: true,
            carteiraId: true,
          },
        },
      },
    });
  }

  async update(
    id: number,
    data: {
      nome?: string;
      cor?: string;
      icone?: string;
      valorAlocado?: number;
      carteiraId?: number | null;
    }
  ) {
    return await prisma.categoria.update({
      where: { id },
      data,
      include: {
        carteira: { select: { id: true, nome_carteira: true, cor: true } },
        operacoes: {
          select: {
            id: true,
            valor: true,
            tipo: true,
            status: true,
            carteiraId: true,
          },
        },
      },
    });
  }

  async delete(id: number) {
    return await prisma.categoria.delete({
      where: { id },
    });
  }
}
