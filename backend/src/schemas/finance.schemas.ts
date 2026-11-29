import { z } from "zod";

const numericField = (label: string) =>
  z.coerce
    .number({ message: `${label} deve ser um número válido` })
    .refine((val) => Number.isFinite(val), `${label} deve ser um número válido`);

export const createCarteiraSchema = z.object({
  nome_carteira: z
    .string()
    .trim()
    .min(1, "Nome da carteira é obrigatório")
    .max(60, "Nome da carteira deve ter no máximo 60 caracteres"),
  cor: z.string().trim().min(1, "Cor é obrigatória").default("#3b82f6"),
  saldo: numericField("Saldo inicial").default(0),
});

export const updateCarteiraSchema = z
  .object({
    nome_carteira: z
      .string()
      .trim()
      .min(1, "Nome da carteira não pode ser vazio")
      .max(60, "Nome da carteira deve ter no máximo 60 caracteres")
      .optional(),
    cor: z.string().trim().min(1, "Cor inválida").optional(),
    saldo: numericField("Saldo").optional(),
  })
  .refine(
    (data) =>
      data.nome_carteira !== undefined ||
      data.cor !== undefined ||
      data.saldo !== undefined,
    { message: "Informe ao menos um campo para atualizar" }
  );

export const updateSaldoSchema = z.object({
  saldo: numericField("Saldo"),
});

export const operacaoStatusSchema = z
  .enum(["concluida", "pendente", "pending"], {
    message: "Status deve ser 'concluida' ou 'pendente'",
  })
  .transform((v) => (v === "pending" ? "pendente" : v));

export const createOperacaoSchema = z.object({
  title: z.string().trim().min(1, "Título é obrigatório").max(100),
  descricao: z.string().trim().max(250).optional().default(""),
  valor: numericField("Valor").refine(
    (val) => val > 0,
    "Valor deve ser maior que zero"
  ),
  tipo: z.enum(["receita", "despesa"], {
    message: "Tipo deve ser 'receita' ou 'despesa'",
  }),
  status: operacaoStatusSchema.default("concluida"),
  carteiraId: z.coerce
    .number({ message: "Carteira é obrigatória" })
    .int()
    .positive("Carteira inválida"),
  categoriaId: z.coerce.number().int().positive().nullable().optional(),
  data: z.string().optional(),
});

export const updateOperacaoSchema = z.object({
  title: z.string().trim().min(1, "Título não pode ser vazio").max(100).optional(),
  descricao: z.string().trim().max(250).optional(),
  valor: numericField("Valor")
    .refine((val) => val > 0, "Valor deve ser maior que zero")
    .optional(),
  tipo: z
    .enum(["receita", "despesa"], {
      message: "Tipo deve ser 'receita' ou 'despesa'",
    })
    .optional(),
  status: operacaoStatusSchema.optional(),
  categoriaId: z.coerce.number().int().positive().nullable().optional(),
  data: z.string().optional(),
});

export const createCategoriaSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, "Nome da categoria é obrigatório")
    .max(50, "Nome da categoria deve ter no máximo 50 caracteres"),
  cor: z.string().trim().min(1).default("#3b82f6"),
  icone: z.string().trim().min(1).default("tag"),
  valorAlocado: numericField("Valor alocado")
    .refine((val) => val >= 0, "Valor alocado não pode ser negativo")
    .default(0),
  carteiraId: z.coerce.number().int().positive().nullable().optional(),
});

export const updateCategoriaSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, "Nome da categoria não pode ser vazio")
    .max(50)
    .optional(),
  cor: z.string().trim().min(1).optional(),
  icone: z.string().trim().min(1).optional(),
  valorAlocado: numericField("Valor alocado")
    .refine((val) => val >= 0, "Valor alocado não pode ser negativo")
    .optional(),
  carteiraId: z.coerce.number().int().positive().nullable().optional(),
});

export const alocarCategoriaSchema = z.object({
  valorAlocado: numericField("Valor alocado").refine(
    (val) => val >= 0,
    "Valor alocado não pode ser negativo"
  ),
});

export const createDividaSchema = z.object({
  devedor: z
    .string()
    .trim()
    .min(1, "Nome da pessoa/entidade é obrigatório")
    .max(80),
  descricao: z.string().trim().max(250).optional().default(""),
  valor: numericField("Valor da dívida").refine(
    (val) => val > 0,
    "Valor da dívida deve ser maior que zero"
  ),
  tipo: z
    .enum(["a_receber", "a_pagar"], {
      message: "Tipo deve ser 'a_receber' ou 'a_pagar'",
    })
    .default("a_receber"),
  carteiraId: z.coerce
    .number({ message: "Conta bancária é obrigatória" })
    .int()
    .positive("Conta bancária inválida"),
  dataVencimento: z.string().nullable().optional(),
});

export const updateDividaSchema = z.object({
  devedor: z.string().trim().min(1).max(80).optional(),
  descricao: z.string().trim().max(250).optional(),
  valor: numericField("Valor da dívida")
    .refine((val) => val > 0, "Valor da dívida deve ser maior que zero")
    .optional(),
  tipo: z.enum(["a_receber", "a_pagar"]).optional(),
  carteiraId: z.coerce.number().int().positive().optional(),
  dataVencimento: z.string().nullable().optional(),
});

export const quitarDividaSchema = z.object({
  status: z.enum(["pendente", "quitada"]).default("quitada"),
  atualizarSaldo: z.boolean().default(true),
});
