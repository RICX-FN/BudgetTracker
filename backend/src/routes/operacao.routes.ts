import { Router } from "express";
import { OperacaoController } from "../controllers/operacao.controller";
import { authMiddleware } from "../middleware/auth.middleware";

const operacaoController = new OperacaoController();

const router = Router();

// Middleware de autenticação
router.use(authMiddleware);

// Rotas de Operação
router.post("/", operacaoController.criar.bind(operacaoController));
router.get(
  "/:carteiraId",
  operacaoController.obter.bind(operacaoController)
);
router.delete("/:id", operacaoController.deletar.bind(operacaoController));

export default router;
