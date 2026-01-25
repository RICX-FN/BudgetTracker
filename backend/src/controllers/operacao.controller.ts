import { Request, Response } from "express";
import { OperacaoService } from "../services/operacao.service";

export class OperacaoController {
  private operacaoService: OperacaoService;

  constructor() {
    this.operacaoService = new OperacaoService();
  }

  async criar(req: Request, res: Response) {
    try {
      const { title, descricao, valor, tipo, carteiraId, data } = req.body;

      const operacao = await this.operacaoService.criarOperacao(
        title,
        descricao,
        valor,
        tipo,
        carteiraId,
        data ? new Date(data) : new Date()
      );

      res.status(201).json(operacao);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async obter(req: Request, res: Response) {
    try {
      const { carteiraId } = req.params;
      const operacoes =
        await this.operacaoService.obterOperacoesCarteira(Number(carteiraId));
      res.json(operacoes);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async deletar(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await this.operacaoService.deletarOperacao(Number(id));
      res.json({ message: "Operação deletada com sucesso" });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}
