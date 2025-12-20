import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/jwt";
import { RegisterInput, LoginInput } from "../schemas/auth.schema";

const prisma = new PrismaClient();

export const registerService = async (data: RegisterInput) => {
  // Verificar se email já existe
  const userExists = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (userExists) {
    throw new Error("Email já cadastrado");
  }

  // Hash da senha
  const hashedPassword = await bcrypt.hash(data.password, 10);

  // Criar usuário
  const user = await prisma.user.create({
    data: {
      email: data.email,
      name: data.name,
      password: hashedPassword,
    },
  });

  // Gerar token
  const token = generateToken(user.id);

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
    token,
  };
};

export const loginService = async (data: LoginInput) => {
  // Procurar usuário por email
  const user = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (!user) {
    throw new Error("Email ou senha inválidos");
  }

  // Verificar senha
  const passwordMatch = await bcrypt.compare(data.password, user.password);

  if (!passwordMatch) {
    throw new Error("Email ou senha inválidos");
  }

  // Gerar token
  const token = generateToken(user.id);

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
    token,
  };
};