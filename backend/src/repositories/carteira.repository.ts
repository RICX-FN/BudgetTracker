import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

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
    });
  }

  async findById(id: number) {
    return await prisma.carteira.findUnique({
      where: { id },
      include: {
        operacoes: {
          orderBy: { data: "desc" },
        },
      },
    });
  }

  async findByUserId(userId: number) {
    return await prisma.carteira.findMany({
      where: { userId },
      include: {
        operacoes: {
          orderBy: { data: "desc" },
          take: 5,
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
    });
  }

  async delete(id: number) {
    return await prisma.carteira.delete({
      where: { id },
    });
  }
}
