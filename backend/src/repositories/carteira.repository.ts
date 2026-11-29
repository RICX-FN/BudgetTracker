import { prisma } from "../utils/prisma";

export class CarteiraRepository {
  async create(
    nome_carteira: string,
    userId: number,
    cor: string,
    saldo: number = 0
  ) {
    return await prisma.carteira.create({
      data: {
        nome_carteira,
        userId,
        cor,
        saldo,
      },
      include: {
        operacoes: {
          include: { categoria: true },
          orderBy: { data: "desc" },
        },
        dividas: {
          orderBy: { createdAt: "desc" },
        },
        categorias: {
          orderBy: { nome: "asc" },
        },
      },
    });
  }

  async findById(id: number) {
    return await prisma.carteira.findUnique({
      where: { id },
      include: {
        operacoes: {
          include: { categoria: true },
          orderBy: { data: "desc" },
        },
        dividas: {
          orderBy: { createdAt: "desc" },
        },
        categorias: {
          orderBy: { nome: "asc" },
        },
      },
    });
  }

  async findByUserId(userId: number) {
    return await prisma.carteira.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
      include: {
        operacoes: {
          include: { categoria: true },
          orderBy: { data: "desc" },
        },
        dividas: {
          orderBy: { createdAt: "desc" },
        },
        categorias: {
          orderBy: { nome: "asc" },
        },
      },
    });
  }

  async update(
    id: number,
    data: { nome_carteira?: string; cor?: string; saldo?: number }
  ) {
    return await prisma.carteira.update({
      where: { id },
      data,
      include: {
        operacoes: {
          include: { categoria: true },
          orderBy: { data: "desc" },
        },
        dividas: {
          orderBy: { createdAt: "desc" },
        },
        categorias: {
          orderBy: { nome: "asc" },
        },
      },
    });
  }

  async delete(id: number) {
    return await prisma.carteira.delete({
      where: { id },
    });
  }
}
