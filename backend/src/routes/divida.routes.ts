import { Router } from "express";
import { DividaController } from "../controllers/divida.controller";
import { authMiddleware } from "../middleware/auth.middleware";

const dividaController = new DividaController();
const router = Router();

router.use(authMiddleware);

router.post("/", dividaController.criar.bind(dividaController));
router.get("/", dividaController.listar.bind(dividaController));
router.put("/:id", dividaController.atualizar.bind(dividaController));
router.patch("/:id/quitar", dividaController.quitar.bind(dividaController));
router.patch("/:id/concluir", dividaController.quitar.bind(dividaController));
router.delete("/:id", dividaController.deletar.bind(dividaController));

export default router;
