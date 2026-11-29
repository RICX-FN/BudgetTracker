import { Router } from "express";
import { CategoriaController } from "../controllers/categoria.controller";
import { authMiddleware } from "../middleware/auth.middleware";

const categoriaController = new CategoriaController();
const router = Router();

router.use(authMiddleware);

router.post("/", categoriaController.criar.bind(categoriaController));
router.get("/", categoriaController.listar.bind(categoriaController));
router.put("/:id", categoriaController.atualizar.bind(categoriaController));
router.patch("/:id/alocar", categoriaController.alocar.bind(categoriaController));
router.delete("/:id", categoriaController.deletar.bind(categoriaController));

export default router;
