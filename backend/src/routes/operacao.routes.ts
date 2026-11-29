import { Router } from "express";
import { OperacaoController } from "../controllers/operacao.controller";
import { authMiddleware } from "../middleware/auth.middleware";

const operacaoController = new OperacaoController();
const router = Router();

router.use(authMiddleware);

router.post("/", operacaoController.criar.bind(operacaoController));
router.get("/", operacaoController.listarTodas.bind(operacaoController));
router.get(
  "/carteira/:carteiraId",
  operacaoController.obter.bind(operacaoController)
);
router.get("/:carteiraId", operacaoController.obter.bind(operacaoController));
router.put("/:id", operacaoController.atualizar.bind(operacaoController));
router.patch(
  "/:id/confirmar",
  operacaoController.confirmar.bind(operacaoController)
);
router.patch(
  "/:id/concluir",
  operacaoController.confirmar.bind(operacaoController)
);
router.delete("/:id", operacaoController.deletar.bind(operacaoController));

export default router;
