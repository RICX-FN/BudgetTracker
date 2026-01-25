import { Request, Response } from "express";
import { CarteiraService } from "../services/carteira.service";

export class CarteiraController {
  private carteiraService: CarteiraService;

  constructor() {
    this.carteiraService = new CarteiraService();
  }

  async criar(req: Request, res: Response) {
    try {
      const { nome_carteira, cor, saldo } = req.body;
      const userId = (req as any).userId;

      const carteira = await this.carteiraService.criarCarteira(
        nome_carteira,
        userId,
        cor,
        saldo
      );

      res.status(201).json(carteira);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async obter(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const carteira = await this.carteiraService.obterCarteira(Number(id));
      res.json(carteira);
    } catch (error: any) {
      res.status(404).json({ error: error.message });
    }
  }

  async obterTodasDoUsuario(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const carteiras =
        await this.carteiraService.obterCarteirasDoUsuario(userId);
      res.json(carteiras);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async atualizar(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { nome_carteira, cor, saldo } = req.body;

      const carteira = await this.carteiraService.atualizarCarteira(Number(id), {
        nome_carteira,
        cor,
        saldo,
      });

      res.json(carteira);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async atualizarSaldo(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { saldo } = req.body;

      if (saldo === undefined) {
        return res.status(400).json({ error: "Saldo é obrigatório" });
      }

      const carteira = await this.carteiraService.atualizarSaldo(
        Number(id),
        saldo
      );
      res.json(carteira);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async deletar(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await this.carteiraService.deletarCarteira(Number(id));
      res.json({ message: "Carteira deletada com sucesso" });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}
