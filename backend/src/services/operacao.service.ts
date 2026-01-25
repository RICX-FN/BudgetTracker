import { OperacaoRepository } from "../repositories/operacao.repository";
import { CarteiraRepository } from "../repositories/carteira.repository";

export class OperacaoService {
  private operacaoRepository: OperacaoRepository;
  private carteiraRepository: CarteiraRepository;

  constructor() {
    this.operacaoRepository = new OperacaoRepository();
    this.carteiraRepository = new CarteiraRepository();
  }

  async criarOperacao(
    title: string,
    descricao: string,
    valor: number,
    tipo: string,
    carteiraId: number,
    data: Date = new Date()
  ) {
    if (!title || !descricao || !valor || !tipo) {
      throw new Error("Todos os campos são obrigatórios");
    }

    if (tipo !== "receita" && tipo !== "despesa") {
      throw new Error("Tipo deve ser 'receita' ou 'despesa'");
    }

    const carteira = await this.carteiraRepository.findById(carteiraId);
    if (!carteira) {
      throw new Error("Carteira não encontrada");
    }

    const operacao = await this.operacaoRepository.create(
      title,
      descricao,
      valor,
      tipo,
      carteiraId,
      data
    );

    // Atualizar saldo da carteira
    const novoSaldo =
      tipo === "receita"
        ? Number(carteira.saldo) + valor
        : Number(carteira.saldo) - valor;

    await this.carteiraRepository.update(carteiraId, { saldo: novoSaldo });

    return operacao;
  }

  async obterOperacoesCarteira(carteiraId: number) {
    return await this.operacaoRepository.findByCarteiraId(carteiraId);
  }

  async obterOperacao(id: number) {
    const operacao = await this.operacaoRepository.findById(id);
    if (!operacao) {
      throw new Error("Operação não encontrada");
    }
    return operacao;
  }

  async deletarOperacao(id: number) {
    const operacao = await this.operacaoRepository.findById(id);
    if (!operacao) {
      throw new Error("Operação não encontrada");
    }

    const carteira = await this.carteiraRepository.findById(
      operacao.carteiraId
    );
    if (!carteira) {
      throw new Error("Carteira não encontrada");
    }

    // Reverter o saldo da carteira
    const novoSaldo =
      operacao.tipo === "receita"
        ? Number(carteira.saldo) - Number(operacao.valor)
        : Number(carteira.saldo) + Number(operacao.valor);

    await this.carteiraRepository.update(operacao.carteiraId, {
      saldo: novoSaldo,
    });

    return await this.operacaoRepository.delete(id);
  }
}
