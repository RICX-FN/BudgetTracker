import { Response } from "express";
import { ZodError } from "zod";

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
  }
}

export function parsePositiveInt(value: unknown, fieldName: string = "ID"): number {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new AppError(`${fieldName} inválido`, 400);
  }
  return num;
}

export function handleControllerError(
  res: Response,
  error: unknown,
  fallbackMessage: string = "Erro interno do servidor"
) {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      error: error.message,
      message: error.message,
    });
  }

  if (error instanceof ZodError) {
    const firstIssue = error.issues[0]?.message || "Dados inválidos";
    return res.status(400).json({
      error: firstIssue,
      message: firstIssue,
      details: error.issues.map((i) => ({
        field: i.path.join("."),
        message: i.message,
      })),
    });
  }

  if (error instanceof Error) {
    return res.status(400).json({
      error: error.message || fallbackMessage,
      message: error.message || fallbackMessage,
    });
  }

  return res.status(500).json({
    error: fallbackMessage,
    message: fallbackMessage,
  });
}
