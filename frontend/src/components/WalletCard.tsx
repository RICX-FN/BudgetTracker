import { CreditCard, Pencil, Trash2, HandCoins } from "lucide-react";
import type { Carteira } from "../types/finance";
import { formatCurrency } from "../utils/formatters";

interface WalletCardProps {
  carteira: Carteira;
  isSelected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export const WalletCard = ({
  carteira,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
}: WalletCardProps) => {
  const saldo = Number(carteira.saldo ?? 0);
  const aReceber = Number(carteira.resumo?.totalAReceber ?? 0);

  return (
    <div
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`group relative rounded-2xl p-5 cursor-pointer transition-all duration-200 overflow-hidden select-none border ${
        isSelected
          ? "ring-2 ring-indigo-400 border-white/30 shadow-xl shadow-indigo-950/50 scale-[1.01]"
          : "border-white/10 opacity-85 hover:opacity-100 hover:border-white/25"
      }`}
      style={{
        background: `linear-gradient(135deg, ${carteira.cor}ee 0%, ${carteira.cor}88 55%, #0f172a 140%)`,
      }}
    >
      {/* Ambient card circles */}
      <div className="absolute -right-6 -top-8 w-28 h-28 rounded-full bg-white/10 blur-xl pointer-events-none" />
      <div className="absolute -left-8 -bottom-10 w-24 h-24 rounded-full bg-black/25 blur-lg pointer-events-none" />

      <div className="relative z-10 flex flex-col justify-between gap-4">
        {/* Top Row */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-7 rounded-md bg-white/20 backdrop-blur-sm border border-white/25 flex items-center justify-center shrink-0">
              <CreditCard className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-white/75 font-semibold">
                Conta Bancária
              </p>
              <h3 className="text-base font-bold text-white truncate">
                {carteira.nome_carteira}
              </h3>
            </div>
          </div>

          <div
            className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onEdit}
              className="p-1.5 rounded-lg bg-black/25 hover:bg-black/45 text-white transition"
              title="Editar conta"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="p-1.5 rounded-lg bg-black/25 hover:bg-rose-600/80 text-white transition"
              title="Excluir conta"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Balance Row */}
        <div>
          <p className="text-[11px] text-white/75 font-medium">
            {saldo >= 0 ? "Saldo disponível" : "Saldo negativo"}
          </p>
          <p
            className={`text-xl font-extrabold font-mono-num tracking-tight mt-0.5 ${
              saldo < 0 ? "text-rose-200" : "text-white"
            }`}
          >
            {formatCurrency(saldo)}
          </p>
        </div>

        {/* Badges Row */}
        {aReceber > 0 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/25 backdrop-blur-sm border border-white/15 w-fit">
            <HandCoins className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="text-[11px] font-semibold text-amber-100 font-mono-num">
              +{formatCurrency(aReceber)} em dívida
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
