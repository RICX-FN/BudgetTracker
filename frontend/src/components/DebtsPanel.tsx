import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  HandCoins,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import type { Carteira, Divida } from "../types/finance";
import { formatCurrency, formatShortDate } from "../utils/formatters";

interface DebtsPanelProps {
  carteira: Carteira;
  dividas: Divida[];
  onCreateDebt: () => void;
  onEditDebt: (divida: Divida) => void;
  onSettleDebt: (divida: Divida) => void;
  onReopenDebt: (divida: Divida) => void;
  onDeleteDebt: (divida: Divida) => void;
}

type DebtFilter = "todas" | "a_receber" | "a_pagar" | "quitadas";

export const DebtsPanel = ({
  carteira,
  dividas,
  onCreateDebt,
  onEditDebt,
  onSettleDebt,
  onReopenDebt,
  onDeleteDebt,
}: DebtsPanelProps) => {
  const [filter, setFilter] = useState<DebtFilter>("todas");

  const saldoConta = Number(carteira.saldo ?? 0);
  const pendentes = dividas.filter((d) => d.status === "pendente");
  const totalAReceber = pendentes
    .filter((d) => d.tipo === "a_receber")
    .reduce((acc, d) => acc + Number(d.valor), 0);
  const totalAPagar = pendentes
    .filter((d) => d.tipo === "a_pagar")
    .reduce((acc, d) => acc + Number(d.valor), 0);
  const saldoProjetado = saldoConta + totalAReceber - totalAPagar;

  const filtered = dividas.filter((d) => {
    if (filter === "quitadas") return d.status === "quitada";
    if (filter === "a_receber") return d.status === "pendente" && d.tipo === "a_receber";
    if (filter === "a_pagar") return d.status === "pendente" && d.tipo === "a_pagar";
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-slide">
      {/* Projection Banner */}
      <div className="rounded-2xl bg-slate-900/75 border border-white/10 p-6 backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <HandCoins className="w-5 h-5 text-amber-400" />
              Valores em Dívida — {carteira.nome_carteira}
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              Controle valores que outras pessoas lhe devem (ex: conta com{" "}
              <span className="text-slate-200 font-medium">400.000 Kz</span> e{" "}
              <span className="text-amber-300 font-medium">30.000 Kz</span> em dívida)
              ou compromissos vinculados a esta conta.
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateDebt}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold shadow-lg shadow-amber-500/20 transition shrink-0"
          >
            <Plus className="w-4 h-4" />
            Registrar Dívida
          </button>
        </div>

        {/* Equation Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl bg-slate-950/70 border border-white/5 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">
              Saldo Atual na Conta
            </p>
            <p className="text-base font-bold font-mono-num text-white mt-1">
              {formatCurrency(saldoConta)}
            </p>
          </div>
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-amber-300">
              + A Receber (Me Devem)
            </p>
            <p className="text-base font-bold font-mono-num text-amber-300 mt-1">
              +{formatCurrency(totalAReceber)}
            </p>
          </div>
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-rose-300">
              - A Pagar (Devo)
            </p>
            <p className="text-base font-bold font-mono-num text-rose-300 mt-1">
              -{formatCurrency(totalAPagar)}
            </p>
          </div>
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-emerald-300">
              = Total Projetado
            </p>
            <p className="text-base font-extrabold font-mono-num text-emerald-300 mt-1">
              {formatCurrency(saldoProjetado)}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "todas", label: `Todas (${dividas.length})` },
              {
                id: "a_receber",
                label: `A Receber (${pendentes.filter((d) => d.tipo === "a_receber").length})`,
              },
              {
                id: "a_pagar",
                label: `A Pagar (${pendentes.filter((d) => d.tipo === "a_pagar").length})`,
              },
              {
                id: "quitadas",
                label: `Concluídas (${dividas.filter((d) => d.status === "quitada").length})`,
              },
            ] as const
          ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
              filter === tab.id
                ? "bg-indigo-600 border-indigo-500 text-white"
                : "bg-slate-900/70 border-white/10 text-slate-400 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Debt List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/40 p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center mx-auto mb-3">
            <HandCoins className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-white">
            Nenhum registro encontrado
          </h4>
          <p className="text-sm text-slate-400 max-w-md mx-auto mt-1.5 mb-5">
            Adicione valores que alguém lhe deve ou dívidas associadas a esta conta
            para visualizar seu saldo real e projetado.
          </p>
          <button
            type="button"
            onClick={onCreateDebt}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold transition"
          >
            <Plus className="w-4 h-4" />
            Registrar primeira dívida
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((divida) => {
            const isReceber = divida.tipo === "a_receber";
            const isQuitada = divida.status === "quitada";

            return (
              <div
                key={divida.id}
                className={`rounded-2xl border p-4 sm:p-5 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isQuitada
                    ? "bg-slate-900/40 border-white/5 opacity-75"
                    : "bg-slate-900/75 border-white/10 hover:border-white/20"
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`p-2.5 rounded-xl border shrink-0 ${
                      isQuitada
                        ? "bg-slate-800 border-white/10 text-slate-400"
                        : isReceber
                          ? "bg-amber-500/15 border-amber-500/30 text-amber-400"
                          : "bg-rose-500/15 border-rose-500/30 text-rose-400"
                    }`}
                  >
                    {isReceber ? (
                      <ArrowDownLeft className="w-5 h-5" />
                    ) : (
                      <ArrowUpRight className="w-5 h-5" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base font-bold text-white truncate">
                        {divida.devedor}
                      </h4>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                          isReceber
                            ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                            : "bg-rose-500/10 border-rose-500/30 text-rose-300"
                        }`}
                      >
                        {isReceber ? "Me deve (A receber)" : "Eu devo (A pagar)"}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          isQuitada
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-slate-800 text-slate-300"
                        }`}
                      >
                        {isQuitada ? "Concluída" : "Pendente"}
                      </span>
                    </div>

                    {divida.descricao && (
                      <p className="text-sm text-slate-400 mt-1">
                        {divida.descricao}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-2">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        Criada em {formatShortDate(divida.createdAt)}
                      </span>
                      {divida.dataVencimento && (
                        <span className="text-slate-400">
                          Vencimento: {formatShortDate(divida.dataVencimento)}
                        </span>
                      )}
                      {isQuitada && divida.dataQuitacao && (
                        <span className="text-emerald-400">
                          Concluída em {formatShortDate(divida.dataQuitacao)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <div className="text-left sm:text-right">
                    <p
                      className={`text-lg font-extrabold font-mono-num ${
                        isQuitada
                          ? "text-slate-400 line-through"
                          : isReceber
                            ? "text-amber-300"
                            : "text-rose-400"
                      }`}
                    >
                      {isReceber ? "+" : "-"}
                      {formatCurrency(divida.valor)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {!isQuitada ? (
                      <button
                        type="button"
                        onClick={() => onSettleDebt(divida)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-500/30 text-emerald-300 text-xs font-semibold transition"
                        title={
                          isReceber
                            ? "Concluir dívida e acrescentar valor ao patrimônio"
                            : "Concluir devolução e reduzir valor da conta"
                        }
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Concluir
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onReopenDebt(divida)}
                        className="p-2 rounded-xl text-slate-400 hover:text-amber-300 hover:bg-amber-500/10 transition"
                        title="Reabrir como pendente"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onEditDebt(divida)}
                      className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition"
                      title="Editar dívida"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteDebt(divida)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                      title="Excluir dívida"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
