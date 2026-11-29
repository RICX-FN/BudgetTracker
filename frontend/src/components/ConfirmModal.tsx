import { AlertTriangle, Trash2 } from "lucide-react";
import { Modal } from "./Modal";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  variant?: "danger" | "warning" | "primary";
  loading?: boolean;
}

export const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirmar",
  variant = "danger",
  loading = false,
}: ConfirmModalProps) => {
  const iconBg =
    variant === "danger"
      ? "bg-rose-500/15 text-rose-400 border-rose-500/30"
      : variant === "warning"
        ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
        : "bg-indigo-500/15 text-indigo-400 border-indigo-500/30";

  const btnStyle =
    variant === "danger"
      ? "bg-rose-600 hover:bg-rose-500 shadow-rose-600/25"
      : variant === "warning"
        ? "bg-amber-600 hover:bg-amber-500 shadow-amber-600/25"
        : "bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/25";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <div className="flex flex-col gap-5">
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-xl border shrink-0 ${iconBg}`}>
            {variant === "danger" ? (
              <Trash2 className="w-5 h-5" />
            ) : (
              <AlertTriangle className="w-5 h-5" />
            )}
          </div>
          <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
            {description}
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 transition"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-lg transition disabled:opacity-50 ${btnStyle}`}
          >
            {loading ? "Processando..." : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
};
