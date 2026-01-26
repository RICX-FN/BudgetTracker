import dotenv from "dotenv";
dotenv.config();

import app from "./app";

const PORT: number = Number(process.env.PORT) || 10000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor rodando em http://0.0.0.0:${PORT}`);
});
