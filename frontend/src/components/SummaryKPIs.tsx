import {
  ArrowDownRight,
  ArrowUpRight,
  HandCoins,
  Layers,
  SlidersHorizontal,
  Wallet,
} from "lucide-react";
import type { Carteira, Categoria, Divida } from "../types/finance";
import { formatCurrency } from "../utils/formatters";

interface SummaryKPIsProps {
  carteira: Carteira;
  categorias: Categoria[];
  dividas: Divida[];
  onOpenUpdateSaldo: () => void;
  onGoToTab: (tab: "operacoes" | "categorias" | "dividas") => void;
}

export const SummaryKPIs = ({
  carteira,
  categorias,
  dividas,
  onOpenUpdateSaldo,
  onGoToTab,
}: SummaryKPIsProps) => {
  const saldo = Number(carteira.saldo ?? 0);

  const pendentes = dividas.filter((d) => d.status === "pendente");
  const totalAReceber = pendentes
    .filter((d) => d.tipo === "a_receber")
    .reduce((acc, d) => acc + Number(d.valor), 0);
  const totalAPagar = pendentes
    .filter((d) => d.tipo === "a_pagar")
    .reduce((acc, d) => acc + Number(d.valor), 0);

  const saldoProjetado = saldo + totalAReceber - totalAPagar;

  const totalAlocado = categorias.reduce(
    (acc, cat) => acc + Number(cat.valorAlocado ?? 0),
    0
  );
  const saldoLivre = saldo - totalAlocado;

  const operacoes = carteira.operacoes ?? [];
  const operacoesConcluidas = operacoes.filter((op) => op.status !== "pendente");
  const operacoesPendentes = operacoes.filter((op) => op.status === "pendente");

  const totalReceitas = operacoesConcluidas
    .filter((op) => op.tipo === "receita")
    .reduce((acc, op) => acc + Number(op.valor), 0);
  const totalDespesas = operacoesConcluidas
    .filter((op) => op.tipo === "despesa")
    .reduce((acc, op) => acc + Number(op.valor), 0);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* KPI 1: Saldo em Conta */}
      <div className="rounded-2xl bg-slate-900/75 border border-white/10 p-5 backdrop-blur-md flex flex-col justify-between gap-3 hover:border-indigo-500/30 transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Saldo em Conta
          </span>
          <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-400">
            <Wallet className="w-4 h-4" />
          </div>
        </div>
        <div>
          <p
            className={`text-2xl font-extrabold font-mono-num tracking-tight ${
              saldo < 0 ? "text-rose-400" : "text-white"
            }`}
          >
            {formatCurrency(saldo)}
          </p>
          <button
            type="button"
            onClick={onOpenUpdateSaldo}
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Ajustar saldo manualmente
          </button>
        </div>
      </div>

      {/* KPI 2: Valores em Dívida */}
      <div
        onClick={() => onGoToTab("dividas")}
        className="rounded-2xl bg-slate-900/75 border border-white/10 p-5 backdrop-blur-md flex flex-col justify-between gap-3 hover:border-amber-500/40 cursor-pointer transition"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Em Dívida (A Receber)
          </span>
          <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400">
            <HandCoins className="w-4 h-4" />
          </div>
        </div>
        <div>
          <p className="text-2xl font-extrabold font-mono-num tracking-tight text-amber-300">
            {formatCurrency(totalAReceber)}
          </p>
          <p className="text-xs text-slate-400 mt-1.5 font-mono-num">
            Projetado:{" "}
            <span className="text-slate-200 font-semibold">
              {formatCurrency(saldoProjetado)}
            </span>
          </p>
        </div>
      </div>

      {/* KPI 3: Organização por Categorias */}
      <div
        onClick={() => onGoToTab("categorias")}
        className="rounded-2xl bg-slate-900/75 border border-white/10 p-5 backdrop-blur-md flex flex-col justify-between gap-3 hover:border-emerald-500/40 cursor-pointer transition"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Organizado em Atividades
          </span>
          <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400">
            <Layers className="w-4 h-4" />
          </div>
        </div>
        <div>
          <p className="text-2xl font-extrabold font-mono-num tracking-tight text-white">
            {formatCurrency(totalAlocado)}
          </p>
          <p className="text-xs text-slate-400 mt-1.5 font-mono-num">
            Livre:{" "}
            <span
              className={`font-semibold ${
                saldoLivre < 0 ? "text-rose-400" : "text-emerald-400"
              }`}
            >
              {formatCurrency(saldoLivre)}
            </span>
          </p>
        </div>
      </div>

      {/* KPI 4: Fluxo de Operações */}
      <div
        onClick={() => onGoToTab("operacoes")}
        className="rounded-2xl bg-slate-900/75 border border-white/10 p-5 backdrop-blur-md flex flex-col justify-between gap-3 hover:border-cyan-500/40 cursor-pointer transition"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Fluxo da Conta
          </span>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/5 text-slate-300">
            {operacoesPendentes.length > 0
              ? `${operacoesPendentes.length} pendente${operacoesPendentes.length > 1 ? "s" : ""}`
              : `${operacoes.length} mov.`}
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
              <ArrowUpRight className="w-3.5 h-3.5" /> Entradas
            </span>
            <span className="font-mono-num font-bold text-emerald-300">
              {formatCurrency(totalReceitas)}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
              <ArrowDownRight className="w-3.5 h-3.5" /> Saídas
            </span>
            <span className="font-mono-num font-bold text-rose-300">
              {formatCurrency(totalDespesas)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
