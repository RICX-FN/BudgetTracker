import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Filter,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import type { Carteira, Categoria, Operacao } from "../types/finance";
import { formatCurrency, formatShortDate } from "../utils/formatters";
import { CategoryIcon } from "../utils/icons";

interface OperationsSectionProps {
  carteira: Carteira;
  categorias: Categoria[];
  search: string;
  onSearchChange: (val: string) => void;
  typeFilter: "todas" | "receita" | "despesa";
  onTypeFilterChange: (val: "todas" | "receita" | "despesa") => void;
  statusFilter: "todos" | "concluida" | "pendente";
  onStatusFilterChange: (val: "todos" | "concluida" | "pendente") => void;
  categoryFilter: number | "todas";
  onCategoryFilterChange: (val: number | "todas") => void;
  onOpenNewOperacao: (tipo: "receita" | "despesa") => void;
  onEditOperacao: (op: Operacao) => void;
  onConfirmOperacao: (op: Operacao) => void;
  onDeleteOperacao: (op: Operacao) => void;
}

export const OperationsSection = ({
  carteira,
  categorias,
  search,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  statusFilter,
  onStatusFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  onOpenNewOperacao,
  onEditOperacao,
  onConfirmOperacao,
  onDeleteOperacao,
}: OperationsSectionProps) => {
  const operacoes = carteira.operacoes ?? [];
  const pendentes = operacoes.filter((op) => op.status === "pendente");

  const filtered = operacoes.filter((op) => {
    const opStatus = op.status ?? "concluida";
    if (typeFilter !== "todas" && op.tipo !== typeFilter) return false;
    if (statusFilter !== "todos" && opStatus !== statusFilter) return false;
    if (categoryFilter !== "todas" && op.categoriaId !== categoryFilter) {
      return false;
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const matchTitle = op.title?.toLowerCase().includes(q);
      const matchDesc = op.descricao?.toLowerCase().includes(q);
      const matchCat = op.categoria?.nome?.toLowerCase().includes(q);
      return matchTitle || matchDesc || matchCat;
    }
    return true;
  });

  return (
    <div className="space-y-5 animate-fade-slide">
      {/* Quick Action Bar */}
      <div className="rounded-2xl bg-slate-900/75 border border-white/10 p-5 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white">
            Movimentações — {carteira.nome_carteira}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Registre entradas, saídas ou movimentos pendentes que ainda vão
            refletir na conta.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenNewOperacao("despesa")}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white text-sm font-semibold shadow-lg shadow-rose-600/20 transition"
          >
            <ArrowDownRight className="w-4 h-4" />
            Nova Despesa
          </button>
          <button
            type="button"
            onClick={() => onOpenNewOperacao("receita")}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 text-white text-sm font-semibold shadow-lg shadow-emerald-600/20 transition"
          >
            <Plus className="w-4 h-4" />
            Nova Receita
          </button>
        </div>
      </div>

      {/* Pending Alert Banner */}
      {pendentes.length > 0 && (
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/25 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 text-xs text-amber-200">
            <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              Você tem{" "}
              <strong className="text-amber-300">
                {pendentes.length}{" "}
                {pendentes.length === 1
                  ? "movimento pendente"
                  : "movimentos pendentes"}
              </strong>{" "}
              aguardando confirmação. Esses valores ainda não alteraram o saldo da
              conta.
            </span>
          </div>
          {statusFilter !== "pendente" && (
            <button
              type="button"
              onClick={() => onStatusFilterChange("pendente")}
              className="text-xs font-bold text-amber-300 hover:text-amber-200 underline underline-offset-2 shrink-0 text-left"
            >
              Ver pendentes
            </button>
          )}
        </div>
      )}

      {/* Filters Bar */}
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar por título, descrição ou categoria..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status Filter */}
          <div className="inline-flex items-center rounded-xl bg-slate-900/80 border border-white/10 p-1">
            {(
              [
                { id: "todos", label: "Todos" },
                { id: "concluida", label: "Concluídos" },
                {
                  id: "pendente",
                  label:
                    pendentes.length > 0
                      ? `Pendentes (${pendentes.length})`
                      : "Pendentes",
                },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onStatusFilterChange(s.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  statusFilter === s.id
                    ? s.id === "pendente"
                      ? "bg-amber-500 text-slate-950"
                      : "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Type Filter */}
          <div className="inline-flex items-center rounded-xl bg-slate-900/80 border border-white/10 p-1">
            {(
              [
                { id: "todas", label: "Todas" },
                { id: "receita", label: "Receitas" },
                { id: "despesa", label: "Despesas" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onTypeFilterChange(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  typeFilter === t.id
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={categoryFilter === "todas" ? "todas" : String(categoryFilter)}
              onChange={(e) =>
                onCategoryFilterChange(
                  e.target.value === "todas" ? "todas" : Number(e.target.value)
                )
              }
              className="pl-8 pr-8 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-xs font-semibold text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="todas">Todas categorias</option>
              {categorias.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nome}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Operations Table */}
      <div className="rounded-2xl bg-slate-900/75 border border-white/10 overflow-hidden backdrop-blur-md">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-400">
              {operacoes.length === 0
                ? "Nenhuma operação registrada nesta conta ainda."
                : "Nenhuma operação corresponde aos filtros selecionados."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-slate-950/50 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-5 font-semibold">Operação</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Categoria</th>
                  <th className="py-3.5 px-4 font-semibold">Data</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Valor</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((op) => {
                  const isReceita = op.tipo === "receita";
                  const isPendente = op.status === "pendente";
                  return (
                    <tr
                      key={op.id}
                      className={`transition-colors group ${
                        isPendente
                          ? "bg-amber-500/[0.03] hover:bg-amber-500/[0.06]"
                          : "hover:bg-white/[0.03]"
                      }`}
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              isPendente
                                ? "bg-amber-500/15 text-amber-400"
                                : isReceita
                                  ? "bg-emerald-500/15 text-emerald-400"
                                  : "bg-rose-500/15 text-rose-400"
                            }`}
                          >
                            {isPendente ? (
                              <Clock className="w-4 h-4" />
                            ) : isReceita ? (
                              <ArrowUpRight className="w-4 h-4" />
                            ) : (
                              <ArrowDownRight className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">
                              {op.title}
                            </p>
                            {op.descricao && op.descricao !== op.title && (
                              <p className="text-xs text-slate-400 truncate max-w-xs">
                                {op.descricao}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {isPendente ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-300">
                            <Clock className="w-3 h-3" />
                            Pendente
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 border border-emerald-500/25 text-emerald-300">
                            <CheckCircle2 className="w-3 h-3" />
                            Concluído
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {op.categoria ? (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border"
                            style={{
                              backgroundColor: `${op.categoria.cor}1a`,
                              borderColor: `${op.categoria.cor}44`,
                              color: op.categoria.cor,
                            }}
                          >
                            <CategoryIcon
                              iconKey={op.categoria.icone}
                              className="w-3.5 h-3.5"
                            />
                            {op.categoria.nome}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-500">
                            Sem categoria
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-400 whitespace-nowrap">
                        {formatShortDate(op.data)}
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <span
                          className={`text-sm font-bold font-mono-num ${
                            isPendente
                              ? "text-amber-300/90"
                              : isReceita
                                ? "text-emerald-400"
                                : "text-rose-400"
                          }`}
                        >
                          {isReceita ? "+" : "-"}
                          {formatCurrency(op.valor)}
                        </span>
                        {isPendente && (
                          <p className="text-[10px] text-amber-400/80">
                            Aguardando refletir
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {isPendente && (
                            <button
                              type="button"
                              onClick={() => onConfirmOperacao(op)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-500/35 text-emerald-300 text-xs font-semibold transition"
                              title="Declarar que o valor chegou/refletiu na conta"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Concluir
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onEditOperacao(op)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                            title="Editar operação"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteOperacao(op)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                            title="Excluir operação"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
