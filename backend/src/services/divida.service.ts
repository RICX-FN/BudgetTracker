import { prisma } from "../utils/prisma";
import { DividaRepository } from "../repositories/divida.repository";
import { CarteiraRepository } from "../repositories/carteira.repository";
import { AppError } from "../utils/errors";

function formatDivida(divida: any) {
  return {
    ...divida,
    valor: Number(divida.valor),
  };
}

export class DividaService {
  private dividaRepository: DividaRepository;
  private carteiraRepository: CarteiraRepository;

  constructor() {
    this.dividaRepository = new DividaRepository();
    this.carteiraRepository = new CarteiraRepository();
  }

  private async ensureCarteiraOwnership(carteiraId: number, userId: number) {
    const carteira = await this.carteiraRepository.findById(carteiraId);
    if (!carteira) {
      throw new AppError("Conta bancária não encontrada", 404);
    }
    if (carteira.userId !== userId) {
      throw new AppError("Acesso negado a esta conta bancária", 403);
    }
    return carteira;
  }

  private async ensureOwnership(id: number, userId: number) {
    const divida = await this.dividaRepository.findById(id);
    if (!divida) {
      throw new AppError("Dívida não encontrada", 404);
    }
    if (divida.userId !== userId) {
      throw new AppError("Acesso negado a esta dívida", 403);
    }
    return divida;
  }

  async criarDivida(params: {
    devedor: string;
    descricao: string;
    valor: number;
    tipo: "a_receber" | "a_pagar";
    carteiraId: number;
    userId: number;
    dataVencimento?: Date | null;
  }) {
    await this.ensureCarteiraOwnership(params.carteiraId, params.userId);
    const created = await this.dividaRepository.create(params);
    return formatDivida(created);
  }

  async listarDividas(
    userId: number,
    filters?: { carteiraId?: number; status?: string; tipo?: string }
  ) {
    if (filters?.carteiraId) {
      await this.ensureCarteiraOwnership(filters.carteiraId, userId);
    }
    const dividas = await this.dividaRepository.findByUserId(userId, filters);
    return dividas.map(formatDivida);
  }

  async atualizarDivida(
    id: number,
    userId: number,
    data: {
      devedor?: string;
      descricao?: string;
      valor?: number;
      tipo?: "a_receber" | "a_pagar";
      carteiraId?: number;
      dataVencimento?: Date | null;
    }
  ) {
    await this.ensureOwnership(id, userId);
    if (data.carteiraId !== undefined) {
      await this.ensureCarteiraOwnership(data.carteiraId, userId);
    }
    const updated = await this.dividaRepository.update(id, data);
    return formatDivida(updated);
  }

  async quitarDivida(
    id: number,
    userId: number,
    status: "pendente" | "quitada",
    atualizarSaldo: boolean = true
  ) {
    const divida = await this.ensureOwnership(id, userId);

    if (divida.status === status) {
      return formatDivida(divida);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updatedDivida = await tx.divida.update({
        where: { id },
        data: {
          status,
          dataQuitacao: status === "quitada" ? new Date() : null,
        },
        include: {
          carteira: { select: { id: true, nome_carteira: true, cor: true } },
        },
      });

      if (atualizarSaldo) {
        const valor = Number(divida.valor);
        const isReceber = divida.tipo === "a_receber";

        if (status === "quitada") {
          const novoSaldo = isReceber
            ? Number(divida.carteira.saldo) + valor
            : Number(divida.carteira.saldo) - valor;

          await tx.carteira.update({
            where: { id: divida.carteiraId },
            data: { saldo: novoSaldo },
          });

          await tx.operacao.create({
            data: {
              title: isReceber
                ? `Recebimento: ${divida.devedor}`
                : `Devolução dívida: ${divida.devedor}`,
              descricao:
                divida.descricao ||
                (isReceber
                  ? `Valor em dívida recebido de ${divida.devedor}`
                  : `Devolução de dívida paga a ${divida.devedor}`),
              valor,
              tipo: isReceber ? "receita" : "despesa",
              status: "concluida",
              dataEfetivacao: new Date(),
              carteiraId: divida.carteiraId,
              data: new Date(),
            },
          });
        } else {
          // Reabrindo dívida: reverter impacto no saldo caso solicitado
          const novoSaldo = isReceber
            ? Number(divida.carteira.saldo) - valor
            : Number(divida.carteira.saldo) + valor;

          await tx.carteira.update({
            where: { id: divida.carteiraId },
            data: { saldo: novoSaldo },
          });
        }
      }

      return updatedDivida;
    });

    return formatDivida(updated);
  }

  async deletarDivida(id: number, userId: number) {
    await this.ensureOwnership(id, userId);
    return await this.dividaRepository.delete(id);
  }
}
