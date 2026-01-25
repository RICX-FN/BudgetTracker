import { useState, useEffect } from "react";
import axios from "axios";
import { Modal } from "../components/Modal";
import "../styles/Dashboard.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3333/api";

interface Carteira {
  id: number;
  nome_carteira: string;
  saldo: number;
  cor: string;
  operacoes: Operacao[];
}

interface Operacao {
  id: number;
  title: string;
  descricao: string;
  valor: number;
  tipo: string;
  data: string;
}

const cores = [
  "#3b82f6", // blue
  "#a855f7", // purple
  "#ec4899", // pink
  "#dc2626", // red
  "#eab308", // yellow
  "#16a34a", // green
  "#6366f1", // indigo
  "#06b6d4", // cyan
];

const mapColorClass = (cor: string): string => {
  return cor;
};

export const Dashboard = () => {
  const [carteiras, setCarteiras] = useState<Carteira[]>([]);
  const [selectedCarteira, setSelectedCarteira] = useState<Carteira | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modais
  const [showAddCarteira, setShowAddCarteira] = useState(false);
  const [showAddOperacao, setShowAddOperacao] = useState(false);
  const [showUpdateSaldo, setShowUpdateSaldo] = useState(false);

  // Estados dos formulários
  const [carteiraForm, setCarteiraForm] = useState({
    nome_carteira: "",
    cor: cores[0],
    saldo: 0,
  });

  const [operacaoForm, setOperacaoForm] = useState({
    title: "",
    descricao: "",
    valor: 0,
    tipo: "despesa",
  });

  const [novoSaldo, setNovoSaldo] = useState(0);

  const getToken = () => {
    const token = localStorage.getItem("token");
    console.log("Token found:", !!token);
    return token;
  };

  const headers = () => {
    const token = getToken();
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setError("Token não encontrado. Faça login novamente.");
      setTimeout(() => {
        window.location.href = "/";
      }, 2000);
      return;
    }
    carregarCarteiras();
  }, []);

  const carregarCarteiras = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/carteiras`, {
        headers: headers(),
      });
      setCarteiras(response.data);
      if (response.data.length > 0) {
        setSelectedCarteira(response.data[0]);
      }
    } catch (err: any) {
      console.error("Erro ao carregar carteiras:", err);
      const errorMsg = err.response?.data?.error || err.message || "Erro ao carregar carteiras";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleAddOperacao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCarteira) return;

    const novoSaldo = selectedCarteira.saldo +
      (operacaoForm.tipo === "receita" ? operacaoForm.valor : -operacaoForm.valor);

    // Se vai ficar negativo, pedir confirmação
    if (novoSaldo < 0) {
      const confirmed = window.confirm(
        `⚠️ AVISO: O saldo ficará NEGATIVO!\n\n` +
        `Saldo atual: ${Number(selectedCarteira.saldo).toFixed(2)}\n` +
        `Movimento: ${operacaoForm.tipo === "despesa" ? "-" : "+"} ${Number(operacaoForm.valor).toFixed(2)}\n` +
        `Novo saldo: ${Number(novoSaldo).toFixed(2)}\n\n` +
        `Deseja continuar mesmo assim?`
      );

      if (!confirmed) {
        return;
      }
    }

    try {
      await axios.post(
        `${API_URL}/operacoes`,
        {
          ...operacaoForm,
          carteiraId: selectedCarteira.id,
        },
        { headers: headers() }
      );
      setOperacaoForm({
        title: "",
        descricao: "",
        valor: 0,
        tipo: "despesa",
      });
      setShowAddOperacao(false);
      carregarCarteiras();
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao criar operação");
    }
  };

  const handleUpdateSaldo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCarteira) return;

    try {
      await axios.patch(
        `${API_URL}/carteiras/${selectedCarteira.id}/saldo`,
        { saldo: novoSaldo },
        { headers: headers() }
      );
      setShowUpdateSaldo(false);
      setNovoSaldo(0);
      carregarCarteiras();
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao atualizar saldo");
    }
  };

  const handleDeleteOperacao = async (id: number) => {
    if (window.confirm("Tem certeza que deseja remover esta operação?")) {
      try {
        await axios.delete(`${API_URL}/operacoes/${id}`, { headers: headers() });
        carregarCarteiras();
      } catch (err: any) {
        setError(err.response?.data?.error || "Erro ao deletar operação");
      }
    }
  };

  const handleDeleteCarteira = async (id: number) => {
    if (window.confirm("Tem certeza que deseja remover esta carteira?")) {
      try {
        await axios.delete(`${API_URL}/carteiras/${id}`, { headers: headers() });
        setSelectedCarteira(null);
        carregarCarteiras();
      } catch (err: any) {
        setError(err.response?.data?.error || "Erro ao deletar carteira");
      }
    }
  };

  const handleAddCarteira = async (e: React.FormEvent) => {
    e.preventDefault();
    if (carteiras.length >= 4) {
      setError("Limite de 4 carteiras atingido");
      return;
    }
    try {
      await axios.post(
        `${API_URL}/carteiras`,
        carteiraForm,
        { headers: headers() }
      );
      setCarteiraForm({
        nome_carteira: "",
        cor: cores[0],
        saldo: 0,
      });
      setShowAddCarteira(false);
      carregarCarteiras();
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao criar carteira");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  if (loading) {
    return (
      <div className="loading-container">
        <p className="loading-text">Carregando...</p>
      </div>
    );
  }

  let currentUser = { name: "Usuário" };
  try {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      currentUser = JSON.parse(userStr);
    }
  } catch (e) {
    console.error("Erro ao fazer parse do user:", e);
  }

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="dashboard-header-content">
          <h1>Budget Tracker</h1>
          <div className="dashboard-header-user">
            <span>{currentUser.name}</span>
            <button
              onClick={handleLogout}
              style={{
                backgroundColor: 'var(--color-red-600)',
                color: 'var(--color-white)',
                padding: '0.5rem 1rem',
                borderRadius: '0.5rem',
                border: 'none',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-red-700)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-red-600)')}
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="dashboard-main">
        {error && (
          <div className="error-message">
            <p>{error}</p>
          </div>
        )}

        <div className="dashboard-grid">
          {/* Cartões - Lateral Esquerda */}
          <div className="carteiras-sidebar">
            <div className="carteiras-header">
              <h2>Minhas carteiras</h2>
              <button
                onClick={() => setShowAddCarteira(true)}
                className="carteiras-add-btn"
                disabled={carteiras.length >= 4}
                style={{
                  opacity: carteiras.length >= 4 ? 0.5 : 1,
                  cursor: carteiras.length >= 4 ? 'not-allowed' : 'pointer',
                }}
              >
                +
              </button>
            </div>
            <div className="carteiras-list">
              {carteiras.map((carteira) => (
                <button
                  key={carteira.id}
                  onClick={() => setSelectedCarteira(carteira)}
                  className={`cartao-button ${selectedCarteira?.id === carteira.id ? 'selected' : ''}`}
                >
                  <div
                    className="cartao"
                    style={{
                      backgroundColor: mapColorClass(carteira.cor),
                      position: 'relative',
                    }}
                  >
                    {/* Botão de Delete */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCarteira(carteira.id);
                      }}
                      style={{
                        position: 'absolute',
                        bottom: '0.5rem',
                        right: '0.5rem',
                        background: 'rgba(0, 0, 0, 0.4)',
                        border: 'none',
                        color: 'var(--color-white)',
                        width: '1.75rem',
                        height: '1.75rem',
                        borderRadius: '50%',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.125rem',
                        zIndex: 10,
                        transition: 'all 0.2s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(220, 38, 38, 0.8)')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.4)')}
                      title="Excluir carteira"
                    >
                      🗑️
                    </button>

                    <div className="cartao-decoration">♦</div>

                    {/* Nome do Cartão e Descrição */}
                    <div className="cartao-content">
                      <p className="cartao-label">Carteira</p>
                      <p className="cartao-name">
                        {carteira.nome_carteira.toUpperCase()}
                      </p>
                      <p style={{
                        fontSize: '0.8rem',
                        marginTop: '0.75rem',
                        opacity: 0.85,
                        fontWeight: 400,
                        maxWidth: '90%',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        {carteira.saldo >= 0
                          ? `Saldo disponível: ${Number(carteira.saldo).toFixed(2)}`
                          : `Saldo em débito: ${Number(carteira.saldo).toFixed(2)}`
                        }
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Conteúdo Principal - Direita */}
          {selectedCarteira && (
            <div className="dashboard-content">
              {/* Título */}
              <div className="carteira-header">
                <div className="carteira-header-flex">

                </div>
              </div>

              {/* Seção Adicionar Operação */}
              <div className="operacoes-form">
                <div className="carteira-title">
                  <h2>{selectedCarteira.nome_carteira}</h2>
                </div>
                <div className="operacoes-form-header">
                  <h3>Adicionar uma operação</h3>
                  <div className="form-header-controls">
                    <button
                      onClick={() => setShowUpdateSaldo(true)}
                      className="carteira-saldo-btn"
                    >
                      Atualizar Saldo
                    </button>
                    <div className="carteira-saldo-info">
                      <p className="carteira-saldo-label">SALDO:</p>
                      <p
                        className="carteira-saldo-value"
                        style={{
                          color: Number(selectedCarteira.saldo) < 0
                            ? 'var(--color-red-400)'
                            : 'var(--color-white)'
                        }}
                      >
                        ${Number(selectedCarteira.saldo).toFixed(2)}kz
                      </p>
                    </div>
                  </div>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setShowAddOperacao(true);
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
                >
                  <div className="form-group">
                    <input
                      type="text"
                      placeholder="BIC / Descrição"
                      required
                      value={operacaoForm.descricao}
                      onChange={(e) =>
                        setOperacaoForm({
                          ...operacaoForm,
                          descricao: e.target.value,
                        })
                      }
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Valor"
                      required
                      value={operacaoForm.valor}
                      onChange={(e) =>
                        setOperacaoForm({
                          ...operacaoForm,
                          valor: parseFloat(e.target.value),
                        })
                      }
                      className="form-input"
                    />
                  </div>
                  <div className="form-buttons">
                    <button
                      type="button"
                      onClick={() => {
                        setOperacaoForm({
                          ...operacaoForm,
                          tipo: "despesa",
                        });
                        setShowAddOperacao(true);
                      }}
                      className="btn-remove"
                    >
                      Remover
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOperacaoForm({
                          ...operacaoForm,
                          tipo: "receita",
                        });
                        setShowAddOperacao(true);
                      }}
                      className="btn-add"
                    >
                      Adicionar
                    </button>
                  </div>
                </form>
              </div>

              {/* Tabela de Operações */}
              <div>
                {selectedCarteira.operacoes && selectedCarteira.operacoes.length > 0 ? (
                  <div style={{ overflowX: 'auto' }}>
                    <table className="operacoes-table">
                      <thead>
                        <tr>
                          <th>Descrição</th>
                          <th>Valor</th>
                          <th>Data</th>
                          <th style={{ textAlign: 'center' }}>Ação</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedCarteira.operacoes.map((operacao) => (
                          <tr key={operacao.id}>
                            <td>
                              <p style={{ fontWeight: 600, color: 'var(--color-white)' }}>
                                {operacao.descricao}
                              </p>
                            </td>
                            <td style={{
                              fontWeight: 600,
                              color: operacao.tipo === "despesa"
                                ? 'var(--color-red-400)'
                                : 'var(--color-green-400)'
                            }}>
                              {operacao.tipo === "despesa" ? "- " : "+ "}
                              {Number(operacao.valor).toFixed(2)}
                            </td>
                            <td style={{ color: 'var(--color-gray-400)' }}>
                              {new Date(operacao.data).toLocaleDateString(
                                "pt-PT"
                              )}
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <button
                                onClick={() =>
                                  handleDeleteOperacao(operacao.id)
                                }
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: 'var(--color-red-400)',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                  fontSize: '1.125rem',
                                }}
                                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-red-300)')}
                                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-red-400)')}
                              >
                                ✕
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="operacoes-empty">
                    Nenhuma operação registrada
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Adicionar Carteira */}
      <Modal
        isOpen={showAddCarteira}
        onClose={() => setShowAddCarteira(false)}
        title="Adicionar Novo Cartão"
      >
        <form onSubmit={handleAddCarteira} className="modal-form">
          <div className="form-field">
            <label className="form-label">Nome do Cartão</label>
            <input
              type="text"
              required
              value={carteiraForm.nome_carteira}
              onChange={(e) =>
                setCarteiraForm({
                  ...carteiraForm,
                  nome_carteira: e.target.value,
                })
              }
              className="form-text-input"
              placeholder="ex: Cartão do Banco"
            />
          </div>

          <div className="form-field">
            <label className="form-label">Cor do Cartão</label>
            <div className="color-selector">
              {cores.map((cor) => (
                <button
                  key={cor}
                  type="button"
                  onClick={() =>
                    setCarteiraForm({ ...carteiraForm, cor })
                  }
                  className={`color-option ${carteiraForm.cor === cor ? 'selected' : ''}`}
                  style={{ backgroundColor: cor }}
                />
              ))}
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Saldo Inicial</label>
            <input
              type="number"
              step="0.01"
              value={carteiraForm.saldo}
              onChange={(e) =>
                setCarteiraForm({
                  ...carteiraForm,
                  saldo: parseFloat(e.target.value),
                })
              }
              className="form-number-input"
              placeholder="0.00"
            />
          </div>

          <button
            type="submit"
            className="modal-submit-btn"
          >
            Criar Cartão
          </button>
        </form>
      </Modal>

      {/* Modal Adicionar Operação */}
      <Modal
        isOpen={showAddOperacao}
        onClose={() => setShowAddOperacao(false)}
        title={
          operacaoForm.tipo === "receita"
            ? "Adicionar Receita"
            : "Registrar Despesa"
        }
      >
        <form onSubmit={handleAddOperacao} className="modal-form">
          <div className="form-field">
            <label className="form-label">Título</label>
            <input
              type="text"
              required
              value={operacaoForm.title}
              onChange={(e) =>
                setOperacaoForm({ ...operacaoForm, title: e.target.value })
              }
              className="form-text-input"
              placeholder="ex: Salário"
            />
          </div>

          <div className="form-field">
            <label className="form-label">Descrição</label>
            <input
              type="text"
              required
              value={operacaoForm.descricao}
              onChange={(e) =>
                setOperacaoForm({
                  ...operacaoForm,
                  descricao: e.target.value,
                })
              }
              className="form-text-input"
              placeholder="ex: Salário mensal"
            />
          </div>

          <div className="form-field">
            <label className="form-label">Valor</label>
            <input
              type="number"
              step="0.01"
              required
              value={operacaoForm.valor}
              onChange={(e) =>
                setOperacaoForm({
                  ...operacaoForm,
                  valor: parseFloat(e.target.value),
                })
              }
              className="form-number-input"
              placeholder="0.00"
            />
          </div>

          <button
            type="submit"
            className="modal-submit-btn"
            style={{
              backgroundColor: operacaoForm.tipo === "receita"
                ? 'var(--color-green-600)'
                : 'var(--color-red-600)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = operacaoForm.tipo === "receita"
                ? 'var(--color-green-700)'
                : 'var(--color-red-700)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = operacaoForm.tipo === "receita"
                ? 'var(--color-green-600)'
                : 'var(--color-red-600)';
            }}
          >
            {operacaoForm.tipo === "receita" ? "Adicionar" : "Remover"}
          </button>
        </form>
      </Modal>

      {/* Modal Atualizar Saldo */}
      <Modal
        isOpen={showUpdateSaldo}
        onClose={() => setShowUpdateSaldo(false)}
        title="Atualizar Saldo"
      >
        <form onSubmit={handleUpdateSaldo} className="modal-form">
          <div className="form-field">
            <label className="form-label">Novo Saldo</label>
            <input
              type="number"
              step="0.01"
              required
              value={novoSaldo}
              onChange={(e) => setNovoSaldo(parseFloat(e.target.value))}
              className="form-number-input"
              placeholder="0.00"
            />
          </div>

          <button
            type="submit"
            className="modal-submit-btn"
          >
            Atualizar
          </button>
        </form>
      </Modal>
    </div>
  );
};
