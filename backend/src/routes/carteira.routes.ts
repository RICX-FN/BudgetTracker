import { Router } from "express";
import { CarteiraController } from "../controllers/carteira.controller";
import { authMiddleware } from "../middleware/auth.middleware";

const carteiraController = new CarteiraController();

const router = Router();

// Middleware de autenticação
router.use(authMiddleware);

// Rotas de Carteira
router.post("/", carteiraController.criar.bind(carteiraController));
router.get(
  "/",
  carteiraController.obterTodasDoUsuario.bind(carteiraController)
);
router.get("/:id", carteiraController.obter.bind(carteiraController));
router.put("/:id", carteiraController.atualizar.bind(carteiraController));
router.patch(
  "/:id/saldo",
  carteiraController.atualizarSaldo.bind(carteiraController)
);
router.delete("/:id", carteiraController.deletar.bind(carteiraController));

export default router;
