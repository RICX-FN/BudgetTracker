import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeftRight,
  HandCoins,
  Layers,
  LogOut,
  Plus,
  Sparkles,
  Wallet,
} from "lucide-react";
import {
  carteirasApi,
  categoriasApi,
  dividasApi,
  extractApiError,
  operacoesApi,
} from "../services/api";
import type {
  Carteira,
  Categoria,
  Divida,
  Operacao,
  User,
} from "../types/finance";
import {
  formatCurrency,
  safeNumber,
  toDateInputValue,
  WALLET_COLORS,
} from "../utils/formatters";
import { CATEGORY_ICONS, CategoryIcon } from "../utils/icons";
import { Modal } from "../components/Modal";
import { ConfirmModal } from "../components/ConfirmModal";
import { ToastContainer, type ToastItem } from "../components/Toast";
import { WalletCard } from "../components/WalletCard";
import { SummaryKPIs } from "../components/SummaryKPIs";
import { OperationsSection } from "../components/OperationsSection";
import { CategoriesPanel } from "../components/CategoriesPanel";
import { DebtsPanel } from "../components/DebtsPanel";

type ActiveTab = "operacoes" | "categorias" | "dividas";

export const Dashboard = () => {
  const navigate = useNavigate();

  const [carteiras, setCarteiras] = useState<Carteira[]>([]);
  const [selectedCarteiraId, setSelectedCarteiraId] = useState<number | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [dividas, setDividas] = useState<Divida[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<ActiveTab>("operacoes");
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Operation Filters
  const [opSearch, setOpSearch] = useState("");
  const [opTypeFilter, setOpTypeFilter] = useState<"todas" | "receita" | "despesa">("todas");
  const [opStatusFilter, setOpStatusFilter] = useState<"todos" | "concluida" | "pendente">("todos");
  const [opCategoryFilter, setOpCategoryFilter] = useState<number | "todas">("todas");

  // Wallet Modals
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [editingWallet, setEditingWallet] = useState<Carteira | null>(null);
  const [walletForm, setWalletForm] = useState({
    nome_carteira: "",
    cor: WALLET_COLORS[0].value,
    saldo: "",
  });

  // Update Balance Modal
  const [showSaldoModal, setShowSaldoModal] = useState(false);
  const [novoSaldoInput, setNovoSaldoInput] = useState("");

  // Operation Modal
  const [showOperacaoModal, setShowOperacaoModal] = useState(false);
  const [editingOperacao, setEditingOperacao] = useState<Operacao | null>(null);
  const [operacaoForm, setOperacaoForm] = useState({
    title: "",
    descricao: "",
    valor: "",
    tipo: "despesa" as "receita" | "despesa",
    status: "concluida" as "concluida" | "pendente",
    categoriaId: "" as string,
    data: "",
  });

  // Category Modal
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Categoria | null>(null);
  const [categoryForm, setCategoryForm] = useState({
    nome: "",
    cor: WALLET_COLORS[1].value,
    icone: "home",
    valorAlocado: "",
    vincularConta: true,
  });

  // Quick Allocate Modal
  const [allocateTarget, setAllocateTarget] = useState<Categoria | null>(null);
  const [allocateValue, setAllocateValue] = useState("");

  // Debt Modal
  const [showDebtModal, setShowDebtModal] = useState(false);
  const [editingDebt, setEditingDebt] = useState<Divida | null>(null);
  const [debtForm, setDebtForm] = useState({
    devedor: "",
    descricao: "",
    valor: "",
    tipo: "a_receber" as "a_receber" | "a_pagar",
    dataVencimento: "",
  });

  // Settle Debt Modal
  const [settleTarget, setSettleTarget] = useState<Divida | null>(null);
  const [settleAtualizarSaldo, setSettleAtualizarSaldo] = useState(true);

  // Confirm Dialog State
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    variant: "danger" | "warning" | "primary";
    onConfirm: () => Promise<void> | void;
  }>({
    isOpen: false,
    title: "",
    description: "",
    confirmLabel: "Confirmar",
    variant: "danger",
    onConfirm: () => {},
  });

  const addToast = (type: ToastItem["type"], message: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const currentUser: User = useMemo(() => {
    try {
      const raw = localStorage.getItem("user");
      if (raw) return JSON.parse(raw);
    } catch {
      // fallback
    }
    return { id: 0, name: "Usuário", email: "" };
  }, []);

  const selectedCarteira = useMemo(
    () => carteiras.find((c) => c.id === selectedCarteiraId) ?? carteiras[0] ?? null,
    [carteiras, selectedCarteiraId]
  );

  const totalConsolidatedBalance = useMemo(
    () => carteiras.reduce((acc, c) => acc + Number(c.saldo ?? 0), 0),
    [carteiras]
  );

  const totalPendingReceivables = useMemo(
    () =>
      carteiras.reduce(
        (acc, c) => acc + Number(c.resumo?.totalAReceber ?? 0),
        0
      ),
    [carteiras]
  );

  const loadAccountDetails = async (carteiraId: number) => {
    try {
      const [catRes, divRes] = await Promise.all([
        categoriasApi.list(carteiraId),
        dividasApi.list({ carteiraId }),
      ]);
      setCategorias(catRes.data);
      setDividas(divRes.data);
    } catch (err) {
      addToast("error", extractApiError(err, "Erro ao carregar dados da conta"));
    }
  };

  const refreshAll = async (preferredCarteiraId?: number | null) => {
    try {
      const res = await carteirasApi.list();
      const list = res.data;
      setCarteiras(list);

      if (list.length === 0) {
        setSelectedCarteiraId(null);
        setCategorias([]);
        setDividas([]);
        return;
      }

      const targetId =
        preferredCarteiraId && list.some((c) => c.id === preferredCarteiraId)
          ? preferredCarteiraId
          : selectedCarteiraId && list.some((c) => c.id === selectedCarteiraId)
            ? selectedCarteiraId
            : list[0].id;

      setSelectedCarteiraId(targetId);
      await loadAccountDetails(targetId);
    } catch (err) {
      addToast("error", extractApiError(err, "Erro ao carregar contas bancárias"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }
    refreshAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectCarteira = async (carteiraId: number) => {
    setSelectedCarteiraId(carteiraId);
    setOpCategoryFilter("todas");
    await loadAccountDetails(carteiraId);
  };

  // --- Wallet Handlers ---
  const openCreateWallet = () => {
    setEditingWallet(null);
    setWalletForm({ nome_carteira: "", cor: WALLET_COLORS[0].value, saldo: "" });
    setShowWalletModal(true);
  };

  const openEditWallet = (carteira: Carteira) => {
    setEditingWallet(carteira);
    setWalletForm({
      nome_carteira: carteira.nome_carteira,
      cor: carteira.cor,
      saldo: String(Number(carteira.saldo ?? 0)),
    });
    setShowWalletModal(true);
  };

  const handleSaveWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const saldoNum = walletForm.saldo === "" ? 0 : safeNumber(walletForm.saldo);
      if (editingWallet) {
        await carteirasApi.update(editingWallet.id, {
          nome_carteira: walletForm.nome_carteira,
          cor: walletForm.cor,
          saldo: saldoNum,
        });
        addToast("success", "Conta atualizada com sucesso");
        setShowWalletModal(false);
        await refreshAll(editingWallet.id);
      } else {
        const res = await carteirasApi.create({
          nome_carteira: walletForm.nome_carteira,
          cor: walletForm.cor,
          saldo: saldoNum,
        });
        addToast("success", "Nova conta bancária criada");
        setShowWalletModal(false);
        await refreshAll(res.data.id);
      }
    } catch (err) {
      addToast("error", extractApiError(err, "Erro ao salvar conta"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteWallet = (carteira: Carteira) => {
    setConfirmState({
      isOpen: true,
      title: "Excluir conta bancária",
      description: `Tem certeza que deseja excluir "${carteira.nome_carteira}"? Todas as operações, categorias vinculadas e dívidas desta conta serão removidas.`,
      confirmLabel: "Excluir conta",
      variant: "danger",
      onConfirm: async () => {
        try {
          setSubmitting(true);
          await carteirasApi.remove(carteira.id);
          addToast("success", "Conta excluída com sucesso");
          setConfirmState((s) => ({ ...s, isOpen: false }));
          await refreshAll(null);
        } catch (err) {
          addToast("error", extractApiError(err, "Erro ao excluir conta"));
        } finally {
          setSubmitting(false);
        }
      },
    });
  };

  const handleSaveSaldo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCarteira) return;
    setSubmitting(true);
    try {
      await carteirasApi.updateSaldo(
        selectedCarteira.id,
        safeNumber(novoSaldoInput)
      );
      addToast("success", "Saldo da conta atualizado");
      setShowSaldoModal(false);
      await refreshAll(selectedCarteira.id);
    } catch (err) {
      addToast("error", extractApiError(err, "Erro ao atualizar saldo"));
    } finally {
      setSubmitting(false);
    }
  };

  // --- Operation Handlers ---
  const openNewOperacao = (tipo: "receita" | "despesa") => {
    setEditingOperacao(null);
    setOperacaoForm({
      title: "",
      descricao: "",
      valor: "",
      tipo,
      status: "concluida",
      categoriaId: "",
      data: new Date().toISOString().split("T")[0],
    });
    setShowOperacaoModal(true);
  };

  const openEditOperacao = (op: Operacao) => {
    setEditingOperacao(op);
    setOperacaoForm({
      title: op.title,
      descricao: op.descricao,
      valor: String(Number(op.valor)),
      tipo: op.tipo,
      status: op.status ?? "concluida",
      categoriaId: op.categoriaId ? String(op.categoriaId) : "",
      data: toDateInputValue(op.data),
    });
    setShowOperacaoModal(true);
  };

  const persistOperacao = async () => {
    if (!selectedCarteira) return;
    setSubmitting(true);
    try {
      const payload = {
        title: operacaoForm.title.trim(),
        descricao: operacaoForm.descricao.trim() || operacaoForm.title.trim(),
        valor: safeNumber(operacaoForm.valor),
        tipo: operacaoForm.tipo,
        status: operacaoForm.status,
        categoriaId: operacaoForm.categoriaId
          ? Number(operacaoForm.categoriaId)
          : null,
        data: operacaoForm.data || undefined,
      };

      if (editingOperacao) {
        await operacoesApi.update(editingOperacao.id, payload);
        addToast("success", "Operação atualizada");
      } else {
        await operacoesApi.create({
          ...payload,
          carteiraId: selectedCarteira.id,
        });
        addToast(
          "success",
          operacaoForm.status === "pendente"
            ? "Movimento pendente registrado (aguardando refletir na conta)"
            : operacaoForm.tipo === "receita"
              ? "Receita registrada na conta"
              : "Despesa registrada na conta"
        );
      }

      setShowOperacaoModal(false);
      await refreshAll(selectedCarteira.id);
    } catch (err) {
      addToast("error", extractApiError(err, "Erro ao salvar operação"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitOperacao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCarteira) return;

    const valor = safeNumber(operacaoForm.valor);
    if (valor <= 0) {
      addToast("error", "Informe um valor maior que zero");
      return;
    }

    const saldoAtual = Number(selectedCarteira.saldo ?? 0);
    const oldStatus = editingOperacao?.status ?? "concluida";
    const oldDelta =
      editingOperacao && oldStatus === "concluida"
        ? editingOperacao.tipo === "receita"
          ? Number(editingOperacao.valor)
          : -Number(editingOperacao.valor)
        : 0;
    const newDelta =
      operacaoForm.status === "concluida"
        ? operacaoForm.tipo === "receita"
          ? valor
          : -valor
        : 0;
    const projectedSaldo = saldoAtual - oldDelta + newDelta;

    if (operacaoForm.status === "concluida" && projectedSaldo < 0) {
      setConfirmState({
        isOpen: true,
        title: "Aviso de saldo negativo",
        description: `Esta operação deixará o saldo da conta "${selectedCarteira.nome_carteira}" negativo.\n\nSaldo atual: ${formatCurrency(saldoAtual)}\nNovo saldo projetado: ${formatCurrency(projectedSaldo)}\n\nDeseja continuar mesmo assim?`,
        confirmLabel: "Sim, registrar mesmo assim",
        variant: "warning",
        onConfirm: async () => {
          setConfirmState((s) => ({ ...s, isOpen: false }));
          await persistOperacao();
        },
      });
      return;
    }

    await persistOperacao();
  };

  const handleConfirmOperacao = (op: Operacao) => {
    if (!selectedCarteira) return;
    const saldoAtual = Number(selectedCarteira.saldo ?? 0);
    const valor = Number(op.valor);
    const novoSaldo = op.tipo === "receita" ? saldoAtual + valor : saldoAtual - valor;

    setConfirmState({
      isOpen: true,
      title: "Confirmar chegada / reflexão do valor",
      description: `Confirmar que "${op.title}" (${op.tipo === "receita" ? "+" : "-"}${formatCurrency(valor)}) já refletiu na conta "${selectedCarteira.nome_carteira}"?\n\nSaldo atual: ${formatCurrency(saldoAtual)}\nNovo saldo: ${formatCurrency(novoSaldo)}`,
      confirmLabel: "Confirmar e atualizar saldo",
      variant: novoSaldo < 0 ? "warning" : "primary",
      onConfirm: async () => {
        try {
          setSubmitting(true);
          await operacoesApi.confirmar(op.id);
          addToast("success", "Movimento concluído e refletido no saldo!");
          setConfirmState((s) => ({ ...s, isOpen: false }));
          await refreshAll(selectedCarteira.id);
        } catch (err) {
          addToast("error", extractApiError(err, "Erro ao confirmar movimento"));
        } finally {
          setSubmitting(false);
        }
      },
    });
  };

  const handleDeleteOperacao = (op: Operacao) => {
    if (!selectedCarteira) return;
    setConfirmState({
      isOpen: true,
      title: "Remover operação",
      description: `Deseja excluir "${op.title}" (${formatCurrency(op.valor)})? O saldo da conta será revertido automaticamente.`,
      confirmLabel: "Remover",
      variant: "danger",
      onConfirm: async () => {
        try {
          setSubmitting(true);
          await operacoesApi.remove(op.id);
          addToast("success", "Operação removida e saldo revertido");
          setConfirmState((s) => ({ ...s, isOpen: false }));
          await refreshAll(selectedCarteira.id);
        } catch (err) {
          addToast("error", extractApiError(err, "Erro ao remover operação"));
        } finally {
          setSubmitting(false);
        }
      },
    });
  };

  // --- Category Handlers ---
  const openCreateCategory = () => {
    setEditingCategory(null);
    setCategoryForm({
      nome: "",
      cor: WALLET_COLORS[1].value,
      icone: "home",
      valorAlocado: "",
      vincularConta: true,
    });
    setShowCategoryModal(true);
  };

  const openEditCategory = (cat: Categoria) => {
    setEditingCategory(cat);
    setCategoryForm({
      nome: cat.nome,
      cor: cat.cor,
      icone: cat.icone,
      valorAlocado: String(Number(cat.valorAlocado ?? 0)),
      vincularConta: cat.carteiraId !== null,
    });
    setShowCategoryModal(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCarteira) return;
    setSubmitting(true);
    try {
      const payload = {
        nome: categoryForm.nome.trim(),
        cor: categoryForm.cor,
        icone: categoryForm.icone,
        valorAlocado:
          categoryForm.valorAlocado === ""
            ? 0
            : safeNumber(categoryForm.valorAlocado),
        carteiraId: categoryForm.vincularConta ? selectedCarteira.id : null,
      };

      if (editingCategory) {
        await categoriasApi.update(editingCategory.id, payload);
        addToast("success", "Categoria atualizada");
      } else {
        await categoriasApi.create(payload);
        addToast("success", `Categoria "${payload.nome}" criada`);
      }

      setShowCategoryModal(false);
      await refreshAll(selectedCarteira.id);
    } catch (err) {
      addToast("error", extractApiError(err, "Erro ao salvar categoria"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickAllocateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allocateTarget || !selectedCarteira) return;
    setSubmitting(true);
    try {
      await categoriasApi.alocar(
        allocateTarget.id,
        safeNumber(allocateValue)
      );
      addToast("success", `Valor de "${allocateTarget.nome}" atualizado`);
      setAllocateTarget(null);
      await refreshAll(selectedCarteira.id);
    } catch (err) {
      addToast("error", extractApiError(err, "Erro ao alocar valor"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = (cat: Categoria) => {
    if (!selectedCarteira) return;
    setConfirmState({
      isOpen: true,
      title: "Excluir categoria",
      description: `Deseja excluir a categoria "${cat.nome}"? As operações já registradas permanecerão na conta sem vínculo com esta categoria.`,
      confirmLabel: "Excluir categoria",
      variant: "danger",
      onConfirm: async () => {
        try {
          setSubmitting(true);
          await categoriasApi.remove(cat.id);
          addToast("success", "Categoria removida");
          setConfirmState((s) => ({ ...s, isOpen: false }));
          await refreshAll(selectedCarteira.id);
        } catch (err) {
          addToast("error", extractApiError(err, "Erro ao excluir categoria"));
        } finally {
          setSubmitting(false);
        }
      },
    });
  };

  // --- Debt Handlers ---
  const openCreateDebt = () => {
    setEditingDebt(null);
    setDebtForm({
      devedor: "",
      descricao: "",
      valor: "",
      tipo: "a_receber",
      dataVencimento: "",
    });
    setShowDebtModal(true);
  };

  const openEditDebt = (divida: Divida) => {
    setEditingDebt(divida);
    setDebtForm({
      devedor: divida.devedor,
      descricao: divida.descricao,
      valor: String(Number(divida.valor)),
      tipo: divida.tipo,
      dataVencimento: toDateInputValue(divida.dataVencimento),
    });
    setShowDebtModal(true);
  };

  const handleSaveDebt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCarteira) return;
    const valor = safeNumber(debtForm.valor);
    if (valor <= 0) {
      addToast("error", "Valor da dívida deve ser maior que zero");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        devedor: debtForm.devedor.trim(),
        descricao: debtForm.descricao.trim(),
        valor,
        tipo: debtForm.tipo,
        carteiraId: selectedCarteira.id,
        dataVencimento: debtForm.dataVencimento || null,
      };

      if (editingDebt) {
        await dividasApi.update(editingDebt.id, payload);
        addToast("success", "Dívida atualizada");
      } else {
        await dividasApi.create(payload);
        addToast("success", "Valor em dívida registrado na conta");
      }

      setShowDebtModal(false);
      await refreshAll(selectedCarteira.id);
    } catch (err) {
      addToast("error", extractApiError(err, "Erro ao salvar dívida"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmSettleDebt = async () => {
    if (!settleTarget || !selectedCarteira) return;
    setSubmitting(true);
    try {
      await dividasApi.quitar(settleTarget.id, {
        status: "quitada",
        atualizarSaldo: settleAtualizarSaldo,
      });
      addToast(
        "success",
        settleAtualizarSaldo
          ? settleTarget.tipo === "a_receber"
            ? "Dívida concluída e valor acrescentado ao seu patrimônio!"
            : "Dívida concluída e valor reduzido da conta!"
          : "Dívida marcada como concluída"
      );
      setSettleTarget(null);
      await refreshAll(selectedCarteira.id);
    } catch (err) {
      addToast("error", extractApiError(err, "Erro ao concluir dívida"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReopenDebt = async (divida: Divida) => {
    if (!selectedCarteira) return;
    try {
      await dividasApi.quitar(divida.id, {
        status: "pendente",
        atualizarSaldo: false,
      });
      addToast("info", "Dívida reaberta como pendente");
      await refreshAll(selectedCarteira.id);
    } catch (err) {
      addToast("error", extractApiError(err, "Erro ao reabrir dívida"));
    }
  };

  const handleDeleteDebt = (divida: Divida) => {
    if (!selectedCarteira) return;
    setConfirmState({
      isOpen: true,
      title: "Excluir registro de dívida",
      description: `Deseja excluir a dívida de "${divida.devedor}" (${formatCurrency(divida.valor)})?`,
      confirmLabel: "Excluir",
      variant: "danger",
      onConfirm: async () => {
        try {
          setSubmitting(true);
          await dividasApi.remove(divida.id);
          addToast("success", "Dívida removida");
          setConfirmState((s) => ({ ...s, isOpen: false }));
          await refreshAll(selectedCarteira.id);
        } catch (err) {
          addToast("error", extractApiError(err, "Erro ao remover dívida"));
        } finally {
          setSubmitting(false);
        }
      },
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#060913] flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
        <p className="text-sm text-slate-400 font-medium">
          Carregando seu painel financeiro...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 relative overflow-x-hidden">
      {/* Subtle Ambient Lights */}
      <div className="fixed top-0 left-1/4 w-[500px] h-[300px] bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[450px] h-[300px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-white leading-none">
                Btracky
              </h1>
              <p className="text-[11px] text-slate-400 mt-0.5 hidden sm:block">
                Gestão Pessoal de Contas & Orçamentos
              </p>
            </div>
          </div>

          {/* Consolidated Pill */}
          <div className="hidden md:flex items-center gap-5 px-4 py-1.5 rounded-2xl bg-slate-900/90 border border-white/10">
            <div className="text-xs">
              <span className="text-slate-400 mr-1.5">Patrimônio em Contas:</span>
              <strong className="font-mono-num text-white">
                {formatCurrency(totalConsolidatedBalance)}
              </strong>
            </div>
            {totalPendingReceivables > 0 && (
              <>
                <div className="w-px h-4 bg-white/10" />
                <div className="text-xs">
                  <span className="text-slate-400 mr-1.5">A Receber:</span>
                  <strong className="font-mono-num text-amber-300">
                    +{formatCurrency(totalPendingReceivables)}
                  </strong>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/10">
              <div className="w-6 h-6 rounded-full bg-indigo-500/25 text-indigo-300 flex items-center justify-center text-xs font-bold">
                {currentUser.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <span className="text-xs font-semibold text-slate-200 max-w-[140px] truncate">
                {currentUser.name}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 text-xs font-semibold transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sidebar: Bank Accounts */}
          <aside className="lg:col-span-4 xl:col-span-3 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">Minhas Contas</h2>
                <p className="text-xs text-slate-400">
                  {carteiras.length}{" "}
                  {carteiras.length === 1 ? "conta ativa" : "contas ativas"}
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateWallet}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition"
              >
                <Plus className="w-4 h-4" />
                Nova Conta
              </button>
            </div>

            {carteiras.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/40 p-6 text-center">
                <p className="text-sm font-semibold text-white">
                  Sem contas cadastradas
                </p>
                <p className="text-xs text-slate-400 mt-1 mb-4">
                  Crie sua primeira conta bancária ou carteira para começar.
                </p>
                <button
                  type="button"
                  onClick={openCreateWallet}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
                >
                  <Plus className="w-4 h-4" />
                  Criar Conta
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                {carteiras.map((carteira) => (
                  <WalletCard
                    key={carteira.id}
                    carteira={carteira}
                    isSelected={selectedCarteira?.id === carteira.id}
                    onSelect={() => handleSelectCarteira(carteira.id)}
                    onEdit={() => openEditWallet(carteira)}
                    onDelete={() => handleDeleteWallet(carteira)}
                  />
                ))}
              </div>
            )}
          </aside>

          {/* Right Workspace */}
          <section className="lg:col-span-8 xl:col-span-9 space-y-6">
            {!selectedCarteira ? (
              <div className="rounded-3xl bg-slate-900/60 border border-white/10 p-12 text-center">
                <Sparkles className="w-10 h-10 text-indigo-400 mx-auto mb-3" />
                <h3 className="text-xl font-bold text-white">
                  Bem-vindo ao Btracky!
                </h3>
                <p className="text-sm text-slate-400 max-w-md mx-auto mt-2 mb-6">
                  Adicione sua primeira conta bancária na lateral esquerda para
                  acompanhar saldo, dívidas a receber e organizar seus gastos por
                  categorias.
                </p>
                <button
                  type="button"
                  onClick={openCreateWallet}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition"
                >
                  <Plus className="w-4 h-4" />
                  Adicionar Conta Bancária
                </button>
              </div>
            ) : (
              <>
                {/* KPI Cards */}
                <SummaryKPIs
                  carteira={selectedCarteira}
                  categorias={categorias}
                  dividas={dividas}
                  onOpenUpdateSaldo={() => {
                    setNovoSaldoInput(String(Number(selectedCarteira.saldo ?? 0)));
                    setShowSaldoModal(true);
                  }}
                  onGoToTab={(tab) => setActiveTab(tab)}
                />

                {/* Workspace Navigation Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <div className="inline-flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab("operacoes")}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                        activeTab === "operacoes"
                          ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/25"
                          : "bg-slate-900/70 text-slate-400 hover:text-white border border-white/10"
                      }`}
                    >
                      <ArrowLeftRight className="w-4 h-4" />
                      Operações
                      <span className="px-1.5 py-0.5 rounded-md bg-black/25 text-[11px] font-mono-num">
                        {(selectedCarteira.operacoes ?? []).length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("categorias")}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                        activeTab === "categorias"
                          ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/25"
                          : "bg-slate-900/70 text-slate-400 hover:text-white border border-white/10"
                      }`}
                    >
                      <Layers className="w-4 h-4" />
                      Categorias & Atividades
                      <span className="px-1.5 py-0.5 rounded-md bg-black/25 text-[11px] font-mono-num">
                        {categorias.length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("dividas")}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                        activeTab === "dividas"
                          ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/25"
                          : "bg-slate-900/70 text-slate-400 hover:text-white border border-white/10"
                      }`}
                    >
                      <HandCoins className="w-4 h-4" />
                      Valores em Dívida
                      <span className="px-1.5 py-0.5 rounded-md bg-black/20 text-[11px] font-mono-num">
                        {dividas.filter((d) => d.status === "pendente").length}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Active Panel */}
                {activeTab === "operacoes" && (
                  <OperationsSection
                    carteira={selectedCarteira}
                    categorias={categorias}
                    search={opSearch}
                    onSearchChange={setOpSearch}
                    typeFilter={opTypeFilter}
                    onTypeFilterChange={setOpTypeFilter}
                    statusFilter={opStatusFilter}
                    onStatusFilterChange={setOpStatusFilter}
                    categoryFilter={opCategoryFilter}
                    onCategoryFilterChange={setOpCategoryFilter}
                    onOpenNewOperacao={openNewOperacao}
                    onEditOperacao={openEditOperacao}
                    onConfirmOperacao={handleConfirmOperacao}
                    onDeleteOperacao={handleDeleteOperacao}
                  />
                )}

                {activeTab === "categorias" && (
                  <CategoriesPanel
                    carteira={selectedCarteira}
                    categorias={categorias}
                    onCreateCategory={openCreateCategory}
                    onEditCategory={openEditCategory}
                    onQuickAllocate={(cat) => {
                      setAllocateTarget(cat);
                      setAllocateValue(String(Number(cat.valorAlocado ?? 0)));
                    }}
                    onDeleteCategory={handleDeleteCategory}
                    onFilterOperationsByCategory={(catId) => {
                      setOpCategoryFilter(catId);
                      setActiveTab("operacoes");
                    }}
                  />
                )}

                {activeTab === "dividas" && (
                  <DebtsPanel
                    carteira={selectedCarteira}
                    dividas={dividas}
                    onCreateDebt={openCreateDebt}
                    onEditDebt={openEditDebt}
                    onSettleDebt={(div) => {
                      setSettleTarget(div);
                      setSettleAtualizarSaldo(true);
                    }}
                    onReopenDebt={handleReopenDebt}
                    onDeleteDebt={handleDeleteDebt}
                  />
                )}
              </>
            )}
          </section>
        </div>
      </main>

      {/* Modal: Criar / Editar Conta Bancária */}
      <Modal
        isOpen={showWalletModal}
        onClose={() => setShowWalletModal(false)}
        title={editingWallet ? "Editar Conta Bancária" : "Nova Conta Bancária"}
        subtitle="Configure o nome, a cor do cartão e o saldo inicial"
      >
        <form onSubmit={handleSaveWallet} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Nome da Conta
            </label>
            <input
              type="text"
              required
              value={walletForm.nome_carteira}
              onChange={(e) =>
                setWalletForm({ ...walletForm, nome_carteira: e.target.value })
              }
              placeholder="ex: Banco BAI, Conta Principal, Poupança"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950/70 border border-white/10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Cor do Cartão
            </label>
            <div className="grid grid-cols-4 gap-2.5">
              {WALLET_COLORS.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  onClick={() =>
                    setWalletForm({ ...walletForm, cor: color.value })
                  }
                  className={`h-10 rounded-xl border-2 transition ${
                    walletForm.cor === color.value
                      ? "border-white scale-105 shadow-lg"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: color.value }}
                  title={color.label}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              {editingWallet ? "Saldo Atual (Kz)" : "Saldo Inicial (Kz)"}
            </label>
            <input
              type="number"
              step="0.01"
              value={walletForm.saldo}
              onChange={(e) =>
                setWalletForm({ ...walletForm, saldo: e.target.value })
              }
              placeholder="ex: 400000"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950/70 border border-white/10 text-sm font-mono-num text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-lg shadow-indigo-600/25 transition disabled:opacity-50"
          >
            {submitting
              ? "Salvando..."
              : editingWallet
                ? "Salvar Alterações"
                : "Criar Conta"}
          </button>
        </form>
      </Modal>

      {/* Modal: Ajustar Saldo */}
      <Modal
        isOpen={showSaldoModal}
        onClose={() => setShowSaldoModal(false)}
        title="Ajustar Saldo da Conta"
        subtitle={selectedCarteira?.nome_carteira}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveSaldo} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Novo Saldo (Kz)
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={novoSaldoInput}
              onChange={(e) => setNovoSaldoInput(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950/70 border border-white/10 text-base font-mono-num text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="0.00"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold transition disabled:opacity-50"
          >
            {submitting ? "Atualizando..." : "Atualizar Saldo"}
          </button>
        </form>
      </Modal>

      {/* Modal: Nova / Editar Operação */}
      <Modal
        isOpen={showOperacaoModal}
        onClose={() => setShowOperacaoModal(false)}
        title={
          editingOperacao
            ? "Editar Operação"
            : operacaoForm.tipo === "receita"
              ? "Nova Receita"
              : "Nova Despesa"
        }
        subtitle={`Conta: ${selectedCarteira?.nome_carteira || ""}`}
      >
        <form onSubmit={handleSubmitOperacao} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-950/80 border border-white/10">
            <button
              type="button"
              onClick={() => setOperacaoForm({ ...operacaoForm, tipo: "despesa" })}
              className={`py-2 rounded-lg text-xs font-bold transition ${
                operacaoForm.tipo === "despesa"
                  ? "bg-rose-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Despesa (Saída)
            </button>
            <button
              type="button"
              onClick={() => setOperacaoForm({ ...operacaoForm, tipo: "receita" })}
              className={`py-2 rounded-lg text-xs font-bold transition ${
                operacaoForm.tipo === "receita"
                  ? "bg-emerald-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Receita (Entrada)
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Status do Movimento
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-950/80 border border-white/10">
              <button
                type="button"
                onClick={() =>
                  setOperacaoForm({ ...operacaoForm, status: "concluida" })
                }
                className={`py-2 px-2 rounded-lg text-xs font-bold transition ${
                  operacaoForm.status === "concluida"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Já refletiu na conta
              </button>
              <button
                type="button"
                onClick={() =>
                  setOperacaoForm({ ...operacaoForm, status: "pendente" })
                }
                className={`py-2 px-2 rounded-lg text-xs font-bold transition ${
                  operacaoForm.status === "pendente"
                    ? "bg-amber-500 text-slate-950"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Pendente (Pending)
              </button>
            </div>
            {operacaoForm.status === "pendente" && (
              <p className="text-[11px] text-amber-300/90 mt-1.5 leading-relaxed">
                Este valor ficará como pendente e não entrará no saldo da conta até
                você clicar em &ldquo;Concluir&rdquo; declarando que chegou/refletiu.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Título
            </label>
            <input
              type="text"
              required
              value={operacaoForm.title}
              onChange={(e) =>
                setOperacaoForm({ ...operacaoForm, title: e.target.value })
              }
              placeholder="ex: Supermercado, Salário, Combustível"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950/70 border border-white/10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Valor (Kz)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={operacaoForm.valor}
                onChange={(e) =>
                  setOperacaoForm({ ...operacaoForm, valor: e.target.value })
                }
                placeholder="0.00"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/70 border border-white/10 text-sm font-mono-num text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Data
              </label>
              <input
                type="date"
                value={operacaoForm.data}
                onChange={(e) =>
                  setOperacaoForm({ ...operacaoForm, data: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/70 border border-white/10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Categoria (Opcional)
              </label>
              <button
                type="button"
                onClick={() => {
                  setShowOperacaoModal(false);
                  openCreateCategory();
                }}
                className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300"
              >
                + Criar nova categoria
              </button>
            </div>
            <select
              value={operacaoForm.categoriaId}
              onChange={(e) =>
                setOperacaoForm({ ...operacaoForm, categoriaId: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950/70 border border-white/10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Sem categoria</option>
              {categorias.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nome}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Descrição / Observação
            </label>
            <input
              type="text"
              value={operacaoForm.descricao}
              onChange={(e) =>
                setOperacaoForm({ ...operacaoForm, descricao: e.target.value })
              }
              placeholder="Detalhes adicionais (opcional)"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950/70 border border-white/10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={`w-full py-3 rounded-xl text-white text-sm font-bold shadow-lg transition disabled:opacity-50 ${
              operacaoForm.tipo === "receita"
                ? "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/25"
                : "bg-rose-600 hover:bg-rose-500 shadow-rose-600/25"
            }`}
          >
            {submitting
              ? "Salvando..."
              : editingOperacao
                ? "Salvar Operação"
                : operacaoForm.tipo === "receita"
                  ? "Registrar Receita"
                  : "Registrar Despesa"}
          </button>
        </form>
      </Modal>

      {/* Modal: Criar / Editar Categoria Personalizada */}
      <Modal
        isOpen={showCategoryModal}
        onClose={() => setShowCategoryModal(false)}
        title={editingCategory ? "Editar Categoria" : "Criar Nova Categoria"}
        subtitle="Defina você mesmo o nome, ícone e valor reservado para esta atividade"
      >
        <form onSubmit={handleSaveCategory} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Nome da Categoria
            </label>
            <input
              type="text"
              required
              value={categoryForm.nome}
              onChange={(e) =>
                setCategoryForm({ ...categoryForm, nome: e.target.value })
              }
              placeholder="ex: Casa, Entretenimento, Treino, Carro..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950/70 border border-white/10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Valor Organizado / Orçamento para esta atividade (Kz)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={categoryForm.valorAlocado}
              onChange={(e) =>
                setCategoryForm({
                  ...categoryForm,
                  valorAlocado: e.target.value,
                })
              }
              placeholder="ex: 100000"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950/70 border border-white/10 text-sm font-mono-num text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Ícone
            </label>
            <div className="grid grid-cols-6 gap-2">
              {CATEGORY_ICONS.map((item) => {
                const selected = categoryForm.icone === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() =>
                      setCategoryForm({ ...categoryForm, icone: item.key })
                    }
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition ${
                      selected
                        ? "bg-indigo-600/25 border-indigo-400 text-white"
                        : "bg-slate-950/60 border-white/10 text-slate-400 hover:text-white"
                    }`}
                    title={item.label}
                  >
                    <CategoryIcon iconKey={item.key} className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Cor da Categoria
            </label>
            <div className="grid grid-cols-8 gap-2">
              {WALLET_COLORS.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  onClick={() =>
                    setCategoryForm({ ...categoryForm, cor: color.value })
                  }
                  className={`h-8 rounded-lg border-2 transition ${
                    categoryForm.cor === color.value
                      ? "border-white scale-110"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: color.value }}
                  title={color.label}
                />
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={categoryForm.vincularConta}
              onChange={(e) =>
                setCategoryForm({
                  ...categoryForm,
                  vincularConta: e.target.checked,
                })
              }
              className="rounded border-white/20 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
            />
            Vincular exclusivamente à conta "{selectedCarteira?.nome_carteira}"
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-lg shadow-indigo-600/25 transition disabled:opacity-50"
          >
            {submitting
              ? "Salvando..."
              : editingCategory
                ? "Salvar Categoria"
                : "Criar Categoria"}
          </button>
        </form>
      </Modal>

      {/* Modal: Ajuste Rápido de Valor Alocado */}
      <Modal
        isOpen={Boolean(allocateTarget)}
        onClose={() => setAllocateTarget(null)}
        title={`Alocar Valor — ${allocateTarget?.nome || ""}`}
        subtitle="Ajuste quanto do saldo deseja reservar para esta categoria"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleQuickAllocateSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Valor Reservado (Kz)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={allocateValue}
              onChange={(e) => setAllocateValue(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950/70 border border-white/10 text-base font-mono-num text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold transition disabled:opacity-50"
          >
            {submitting ? "Salvando..." : "Atualizar Orçamento"}
          </button>
        </form>
      </Modal>

      {/* Modal: Registrar / Editar Dívida */}
      <Modal
        isOpen={showDebtModal}
        onClose={() => setShowDebtModal(false)}
        title={editingDebt ? "Editar Dívida" : "Registrar Valor em Dívida"}
        subtitle={`Associada à conta: ${selectedCarteira?.nome_carteira || ""}`}
      >
        <form onSubmit={handleSaveDebt} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-950/80 border border-white/10">
            <button
              type="button"
              onClick={() => setDebtForm({ ...debtForm, tipo: "a_receber" })}
              className={`py-2 px-2 rounded-lg text-xs font-bold transition ${
                debtForm.tipo === "a_receber"
                  ? "bg-amber-500 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Alguém me deve (A receber)
            </button>
            <button
              type="button"
              onClick={() => setDebtForm({ ...debtForm, tipo: "a_pagar" })}
              className={`py-2 px-2 rounded-lg text-xs font-bold transition ${
                debtForm.tipo === "a_pagar"
                  ? "bg-rose-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Eu devo (A pagar)
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              {debtForm.tipo === "a_receber"
                ? "Quem está devendo?"
                : "A quem você deve?"}
            </label>
            <input
              type="text"
              required
              value={debtForm.devedor}
              onChange={(e) =>
                setDebtForm({ ...debtForm, devedor: e.target.value })
              }
              placeholder="ex: João Silva, Cliente ABC"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950/70 border border-white/10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Valor em Dívida (Kz)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={debtForm.valor}
                onChange={(e) =>
                  setDebtForm({ ...debtForm, valor: e.target.value })
                }
                placeholder="ex: 30000"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/70 border border-white/10 text-sm font-mono-num text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Previsão / Vencimento
              </label>
              <input
                type="date"
                value={debtForm.dataVencimento}
                onChange={(e) =>
                  setDebtForm({ ...debtForm, dataVencimento: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/70 border border-white/10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Descrição / Motivo
            </label>
            <input
              type="text"
              value={debtForm.descricao}
              onChange={(e) =>
                setDebtForm({ ...debtForm, descricao: e.target.value })
              }
              placeholder="ex: Empréstimo feito em dinheiro / transferência"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950/70 border border-white/10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold shadow-lg shadow-amber-500/20 transition disabled:opacity-50"
          >
            {submitting
              ? "Salvando..."
              : editingDebt
                ? "Salvar Dívida"
                : "Registrar Dívida"}
          </button>
        </form>
      </Modal>

      {/* Modal: Concluir Dívida */}
      <Modal
        isOpen={Boolean(settleTarget)}
        onClose={() => setSettleTarget(null)}
        title={
          settleTarget?.tipo === "a_receber"
            ? "Concluir Dívida (Valor Recebido)"
            : "Concluir Dívida (Devolução Paga)"
        }
        maxWidthClass="max-w-md"
      >
        {settleTarget && (
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-950/70 border border-white/10 p-4 space-y-1">
              <p className="text-xs text-slate-400">Pessoa / Entidade</p>
              <p className="text-base font-bold text-white">
                {settleTarget.devedor}
              </p>
              <p className="text-lg font-extrabold font-mono-num text-amber-300 pt-1">
                {formatCurrency(settleTarget.valor)}
              </p>
            </div>

            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 cursor-pointer">
              <input
                type="checkbox"
                checked={settleAtualizarSaldo}
                onChange={(e) => setSettleAtualizarSaldo(e.target.checked)}
                className="mt-0.5 rounded border-white/20 bg-slate-950 text-emerald-500 focus:ring-emerald-500"
              />
              <span className="text-xs text-slate-200 leading-relaxed">
                {settleTarget.tipo === "a_receber"
                  ? `Acrescentar automaticamente +${formatCurrency(settleTarget.valor)} ao saldo da conta "${selectedCarteira?.nome_carteira}" e ao seu patrimônio.`
                  : `Reduzir automaticamente -${formatCurrency(settleTarget.valor)} do saldo da conta "${selectedCarteira?.nome_carteira}" após a devolução.`}
              </span>
            </label>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSettleTarget(null)}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmSettleDebt}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/25 transition disabled:opacity-50"
              >
                {submitting ? "Processando..." : "Concluir Dívida"}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Global Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmState.isOpen}
        onClose={() => setConfirmState((s) => ({ ...s, isOpen: false }))}
        onConfirm={confirmState.onConfirm}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel={confirmState.confirmLabel}
        variant={confirmState.variant}
        loading={submitting}
      />

      {/* Toast Notifications */}
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((prev) => prev.filter((t) => t.id !== id))
        }
      />
    </div>
  );
};
