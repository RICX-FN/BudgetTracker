import { CarteiraRepository } from "../repositories/carteira.repository";

export class CarteiraService {
  private carteiraRepository: CarteiraRepository;

  constructor() {
    this.carteiraRepository = new CarteiraRepository();
  }

  async criarCarteira(
    nome_carteira: string,
    userId: number,
    cor: string,
    saldo: number = 0
  ) {
    if (!nome_carteira || !cor) {
      throw new Error("Nome da carteira e cor são obrigatórios");
    }

    return await this.carteiraRepository.create(
      nome_carteira,
      userId,
      cor,
      saldo
    );
  }

  async obterCarteira(id: number) {
    const carteira = await this.carteiraRepository.findById(id);
    if (!carteira) {
      throw new Error("Carteira não encontrada");
    }
    return carteira;
  }

  async obterCarteirasDoUsuario(userId: number) {
    return await this.carteiraRepository.findByUserId(userId);
  }

  async atualizarCarteira(
    id: number,
    data: { nome_carteira?: string; cor?: string; saldo?: number }
  ) {
    const carteira = await this.carteiraRepository.findById(id);
    if (!carteira) {
      throw new Error("Carteira não encontrada");
    }
    return await this.carteiraRepository.update(id, data);
  }

  async atualizarSaldo(id: number, novoSaldo: number) {
    const carteira = await this.carteiraRepository.findById(id);
    if (!carteira) {
      throw new Error("Carteira não encontrada");
    }
    return await this.carteiraRepository.update(id, { saldo: novoSaldo });
  }

  async deletarCarteira(id: number) {
    const carteira = await this.carteiraRepository.findById(id);
    if (!carteira) {
      throw new Error("Carteira não encontrada");
    }
    return await this.carteiraRepository.delete(id);
  }
}
