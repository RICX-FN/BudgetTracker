import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import carteiraRoutes from "./routes/carteira.routes";
import operacaoRoutes from "./routes/operacao.routes";
import categoriaRoutes from "./routes/categoria.routes";
import dividaRoutes from "./routes/divida.routes";
import { prisma } from "./utils/prisma";

const app = express();

const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const defaultDevOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, "");
      if (
        allowedOrigins.includes(normalized) ||
        defaultDevOrigins.includes(normalized) ||
        allowedOrigins.length === 0
      ) {
        return callback(null, true);
      }
      return callback(new Error("Origem não permitida pelo CORS"));
    },
    credentials: true,
  })
);

app.use(express.json());

app.get("/api/health", async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.json({ status: "ok", database: "connected" });
  } catch {
    return res.status(503).json({ status: "error", database: "disconnected" });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/carteiras", carteiraRoutes);
app.use("/api/operacoes", operacaoRoutes);
app.use("/api/categorias", categoriaRoutes);
app.use("/api/dividas", dividaRoutes);

app.use((_req: Request, res: Response) => {
  return res.status(404).json({
    error: "Rota não encontrada",
    message: "Rota não encontrada",
  });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  return res.status(500).json({
    error: err.message || "Erro interno do servidor",
    message: err.message || "Erro interno do servidor",
  });
});

export default app;
