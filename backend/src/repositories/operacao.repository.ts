import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export class OperacaoRepository {
  async create(
    title: string,
    descricao: string,
    valor: number,
    tipo: string,
    carteiraId: number,
    data: Date = new Date()
  ) {
    return await prisma.operacao.create({
      data: {
        title,
        descricao,
        valor,
        tipo,
        carteiraId,
        data,
      },
    });
  }

  async findByCarteiraId(carteiraId: number) {
    return await prisma.operacao.findMany({
      where: { carteiraId },
      orderBy: { data: "desc" },
    });
  }

  async findById(id: number) {
    return await prisma.operacao.findUnique({
      where: { id },
    });
  }

  async update(
    id: number,
    data: { title?: string; descricao?: string; valor?: number; tipo?: string }
  ) {
    return await prisma.operacao.update({
      where: { id },
      data,
    });
  }

  async delete(id: number) {
    return await prisma.operacao.delete({
      where: { id },
    });
  }
}
