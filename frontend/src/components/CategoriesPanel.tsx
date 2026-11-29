import {
  AlertTriangle,
  Layers,
  Pencil,
  Plus,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import type { Carteira, Categoria } from "../types/finance";
import { formatCurrency } from "../utils/formatters";
import { CategoryIcon } from "../utils/icons";

interface CategoriesPanelProps {
  carteira: Carteira;
  categorias: Categoria[];
  onCreateCategory: () => void;
  onEditCategory: (categoria: Categoria) => void;
  onQuickAllocate: (categoria: Categoria) => void;
  onDeleteCategory: (categoria: Categoria) => void;
  onFilterOperationsByCategory: (categoriaId: number) => void;
}

export const CategoriesPanel = ({
  carteira,
  categorias,
  onCreateCategory,
  onEditCategory,
  onQuickAllocate,
  onDeleteCategory,
  onFilterOperationsByCategory,
}: CategoriesPanelProps) => {
  const saldoConta = Number(carteira.saldo ?? 0);
  const totalAlocado = categorias.reduce(
    (sum, cat) => sum + Number(cat.valorAlocado ?? 0),
    0
  );
  const totalGasto = categorias.reduce(
    (sum, cat) => sum + Number(cat.totalGasto ?? 0),
    0
  );
  const saldoLivre = saldoConta - totalAlocado;
  const percentAlocado =
    saldoConta > 0 ? Math.min(100, Math.round((totalAlocado / saldoConta) * 100)) : 0;

  return (
    <div className="space-y-6 animate-fade-slide">
      {/* Distribution Overview Card */}
      <div className="rounded-2xl bg-slate-900/75 border border-white/10 p-6 backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              Organização de Valores — {carteira.nome_carteira}
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              Crie suas próprias categorias (ex: Casa, Entretenimento, Treino, Carro) e
              distribua o saldo da conta para cada atividade.
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateCategory}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/25 transition shrink-0"
          >
            <Plus className="w-4 h-4" />
            Nova Categoria
          </button>
        </div>

        {/* Allocation Bar */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-300 font-medium">
              Alocado nas categorias:{" "}
              <strong className="font-mono-num text-white">
                {formatCurrency(totalAlocado)}
              </strong>{" "}
              ({saldoConta > 0 ? `${Math.round((totalAlocado / saldoConta) * 100)}%` : "0%"} do saldo)
            </span>
            <span className="text-slate-300 font-medium">
              Saldo livre não alocado:{" "}
              <strong
                className={`font-mono-num ${
                  saldoLivre < 0 ? "text-rose-400" : "text-emerald-400"
                }`}
              >
                {formatCurrency(saldoLivre)}
              </strong>
            </span>
          </div>

          <div className="h-3 w-full rounded-full bg-slate-800 overflow-hidden flex">
            {categorias.map((cat) => {
              const val = Number(cat.valorAlocado ?? 0);
              const width =
                saldoConta > 0 ? Math.max(0, (val / Math.max(saldoConta, totalAlocado)) * 100) : 0;
              if (width <= 0) return null;
              return (
                <div
                  key={cat.id}
                  title={`${cat.nome}: ${formatCurrency(val)}`}
                  style={{
                    width: `${width}%`,
                    backgroundColor: cat.cor,
                  }}
                  className="h-full transition-all duration-300 border-r border-slate-950/60 last:border-r-0"
                />
              );
            })}
          </div>

          {saldoLivre < 0 && (
            <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3.5 py-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>
                Você alocou{" "}
                <strong className="font-mono-num">
                  {formatCurrency(Math.abs(saldoLivre))}
                </strong>{" "}
                acima do saldo atual disponível desta conta.
              </span>
            </div>
          )}

          {categorias.length > 0 && (
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-400">
              <span>
                Categorias ativas: <strong className="text-slate-200">{categorias.length}</strong>
              </span>
              <span>
                Total gasto nas categorias:{" "}
                <strong className="text-rose-300 font-mono-num">
                  {formatCurrency(totalGasto)}
                </strong>
              </span>
              <span>
                Uso do saldo: <strong className="text-slate-200">{percentAlocado}%</strong>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Categories Grid */}
      {categorias.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/40 p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center mx-auto mb-3">
            <Layers className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-white">
            Nenhuma categoria criada ainda
          </h4>
          <p className="text-sm text-slate-400 max-w-md mx-auto mt-1.5 mb-5">
            Crie categorias personalizadas como <strong className="text-slate-200">Casa</strong>,{" "}
            <strong className="text-slate-200">Entretenimento</strong>,{" "}
            <strong className="text-slate-200">Treino</strong> ou{" "}
            <strong className="text-slate-200">Carro</strong> para reservar e acompanhar
            os gastos de cada atividade.
          </p>
          <button
            type="button"
            onClick={onCreateCategory}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition"
          >
            <Plus className="w-4 h-4" />
            Criar minha primeira categoria
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categorias.map((categoria) => {
            const alocado = Number(categoria.valorAlocado ?? 0);
            const gasto = Number(categoria.totalGasto ?? 0);
            const restante = alocado - gasto;
            const pct =
              alocado > 0 ? Math.round((gasto / alocado) * 100) : gasto > 0 ? 100 : 0;

            const barColor =
              pct >= 100
                ? "bg-rose-500"
                : pct >= 75
                  ? "bg-amber-500"
                  : "bg-emerald-500";

            return (
              <div
                key={categoria.id}
                className="rounded-2xl bg-slate-900/75 border border-white/10 p-5 hover:border-white/20 transition flex flex-col justify-between gap-4"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-lg shrink-0"
                      style={{
                        backgroundColor: `${categoria.cor}25`,
                        border: `1px solid ${categoria.cor}66`,
                        color: categoria.cor,
                      }}
                    >
                      <CategoryIcon iconKey={categoria.icone} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-base font-bold text-white truncate">
                        {categoria.nome}
                      </h4>
                      <span className="text-[11px] text-slate-400">
                        {categoria.carteiraId
                          ? `Conta: ${categoria.carteira?.nome_carteira || carteira.nome_carteira}`
                          : "Categoria global"}
                        {" • "}
                        {categoria.operacoesCount ?? 0} mov.
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onQuickAllocate(categoria)}
                      className="p-2 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10 transition"
                      title="Ajustar valor alocado"
                    >
                      <SlidersHorizontal className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditCategory(categoria)}
                      className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                      title="Editar categoria"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCategory(categoria)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                      title="Excluir categoria"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Amounts */}
                <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-950/60 border border-white/5 p-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">
                      Reservado
                    </p>
                    <p className="text-xs sm:text-sm font-bold font-mono-num text-white mt-0.5">
                      {formatCurrency(alocado)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">
                      Gasto
                    </p>
                    <p className="text-xs sm:text-sm font-bold font-mono-num text-rose-300 mt-0.5">
                      {formatCurrency(gasto)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">
                      Disponível
                    </p>
                    <p
                      className={`text-xs sm:text-sm font-bold font-mono-num mt-0.5 ${
                        restante < 0 ? "text-rose-400" : "text-emerald-400"
                      }`}
                    >
                      {formatCurrency(restante)}
                    </p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Consumo do orçamento</span>
                    <span
                      className={`font-semibold font-mono-num ${
                        pct >= 100
                          ? "text-rose-400"
                          : pct >= 75
                            ? "text-amber-300"
                            : "text-emerald-400"
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onFilterOperationsByCategory(categoria.id)}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 text-left w-fit transition"
                >
                  Ver operações desta categoria →
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
