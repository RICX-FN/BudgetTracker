import { CarteiraRepository } from "../repositories/carteira.repository";
import { AppError } from "../utils/errors";

function formatCarteira(carteira: any) {
  const saldo = Number(carteira.saldo ?? 0);
  const dividasPendentes = (carteira.dividas ?? []).filter(
    (d: any) => d.status === "pendente"
  );
  const totalAReceber = dividasPendentes
    .filter((d: any) => d.tipo === "a_receber")
    .reduce((acc: number, d: any) => acc + Number(d.valor), 0);
  const totalAPagar = dividasPendentes
    .filter((d: any) => d.tipo === "a_pagar")
    .reduce((acc: number, d: any) => acc + Number(d.valor), 0);

  const totalAlocado = (carteira.categorias ?? []).reduce(
    (acc: number, c: any) => acc + Number(c.valorAlocado ?? 0),
    0
  );

  const operacoesPendentes = (carteira.operacoes ?? []).filter(
    (op: any) => op.status === "pendente"
  );
  const receitasPendentes = operacoesPendentes
    .filter((op: any) => op.tipo === "receita")
    .reduce((acc: number, op: any) => acc + Number(op.valor), 0);
  const despesasPendentes = operacoesPendentes
    .filter((op: any) => op.tipo === "despesa")
    .reduce((acc: number, op: any) => acc + Number(op.valor), 0);

  return {
    ...carteira,
    saldo,
    resumo: {
      saldoAtual: saldo,
      totalAReceber,
      totalAPagar,
      saldoProjetado: saldo + totalAReceber - totalAPagar,
      totalAlocado,
      saldoLivre: saldo - totalAlocado,
      receitasPendentes,
      despesasPendentes,
      operacoesPendentesCount: operacoesPendentes.length,
    },
    operacoes: (carteira.operacoes ?? []).map((op: any) => ({
      ...op,
      valor: Number(op.valor),
    })),
    dividas: (carteira.dividas ?? []).map((d: any) => ({
      ...d,
      valor: Number(d.valor),
    })),
    categorias: (carteira.categorias ?? []).map((c: any) => ({
      ...c,
      valorAlocado: Number(c.valorAlocado),
    })),
  };
}

export class CarteiraService {
  private carteiraRepository: CarteiraRepository;

  constructor() {
    this.carteiraRepository = new CarteiraRepository();
  }

  private async ensureOwnership(id: number, userId: number) {
    const carteira = await this.carteiraRepository.findById(id);
    if (!carteira) {
      throw new AppError("Carteira não encontrada", 404);
    }
    if (carteira.userId !== userId) {
      throw new AppError("Acesso negado a esta carteira", 403);
    }
    return carteira;
  }

  async criarCarteira(
    nome_carteira: string,
    userId: number,
    cor: string,
    saldo: number = 0
  ) {
    const created = await this.carteiraRepository.create(
      nome_carteira,
      userId,
      cor,
      saldo
    );
    return formatCarteira(created);
  }

  async obterCarteira(id: number, userId: number) {
    const carteira = await this.ensureOwnership(id, userId);
    return formatCarteira(carteira);
  }

  async obterCarteirasDoUsuario(userId: number) {
    const carteiras = await this.carteiraRepository.findByUserId(userId);
    return carteiras.map(formatCarteira);
  }

  async atualizarCarteira(
    id: number,
    userId: number,
    data: { nome_carteira?: string; cor?: string; saldo?: number }
  ) {
    await this.ensureOwnership(id, userId);
    const updated = await this.carteiraRepository.update(id, data);
    return formatCarteira(updated);
  }

  async atualizarSaldo(id: number, userId: number, novoSaldo: number) {
    await this.ensureOwnership(id, userId);
    const updated = await this.carteiraRepository.update(id, {
      saldo: novoSaldo,
    });
    return formatCarteira(updated);
  }

  async deletarCarteira(id: number, userId: number) {
    await this.ensureOwnership(id, userId);
    return await this.carteiraRepository.delete(id);
  }
}
