import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import carteiraRoutes from "./routes/carteira.routes";
import operacaoRoutes from "./routes/operacao.routes";

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "https://btracky.netlify.app/",
    credentials: true,
  }),
);
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/carteiras", carteiraRoutes);
app.use("/api/operacoes", operacaoRoutes);

export default app;
