import { prisma } from "../utils/prisma";

export class DividaRepository {
  async create(data: {
    devedor: string;
    descricao: string;
    valor: number;
    tipo: string;
    carteiraId: number;
    userId: number;
    dataVencimento?: Date | null;
  }) {
    return await prisma.divida.create({
      data: {
        devedor: data.devedor,
        descricao: data.descricao,
        valor: data.valor,
        tipo: data.tipo,
        carteiraId: data.carteiraId,
        userId: data.userId,
        dataVencimento: data.dataVencimento ?? null,
      },
      include: {
        carteira: { select: { id: true, nome_carteira: true, cor: true } },
      },
    });
  }

  async findByUserId(
    userId: number,
    filters?: { carteiraId?: number; status?: string; tipo?: string }
  ) {
    return await prisma.divida.findMany({
      where: {
        userId,
        ...(filters?.carteiraId ? { carteiraId: filters.carteiraId } : {}),
        ...(filters?.status ? { status: filters.status } : {}),
        ...(filters?.tipo ? { tipo: filters.tipo } : {}),
      },
      include: {
        carteira: { select: { id: true, nome_carteira: true, cor: true } },
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    });
  }

  async findById(id: number) {
    return await prisma.divida.findUnique({
      where: { id },
      include: {
        carteira: true,
      },
    });
  }

  async update(
    id: number,
    data: {
      devedor?: string;
      descricao?: string;
      valor?: number;
      tipo?: string;
      status?: string;
      carteiraId?: number;
      dataVencimento?: Date | null;
      dataQuitacao?: Date | null;
    }
  ) {
    return await prisma.divida.update({
      where: { id },
      data,
      include: {
        carteira: { select: { id: true, nome_carteira: true, cor: true } },
      },
    });
  }

  async delete(id: number) {
    return await prisma.divida.delete({
      where: { id },
    });
  }
}
