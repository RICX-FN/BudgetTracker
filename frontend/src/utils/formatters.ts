export function formatCurrency(value: number | string | undefined | null): string {
  const num = Number(value ?? 0);
  const safe = Number.isFinite(num) ? num : 0;
  const formatted = new Intl.NumberFormat("pt-PT", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
  return `${formatted} Kz`;
}

export function formatShortDate(dateString?: string | null): string {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("pt-PT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function toDateInputValue(dateString?: string | null): string {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0];
}

export function safeNumber(val: string | number): number {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  const parsed = parseFloat(val);
  return Number.isFinite(parsed) ? parsed : 0;
}

export const WALLET_COLORS = [
  { label: "Azul Royal", value: "#3b82f6" },
  { label: "Índigo", value: "#6366f1" },
  { label: "Violeta", value: "#8b5cf6" },
  { label: "Esmeralda", value: "#10b981" },
  { label: "Ciano", value: "#06b6d4" },
  { label: "Rosa", value: "#ec4899" },
  { label: "Âmbar", value: "#f59e0b" },
  { label: "Carmesim", value: "#ef4444" },
];
