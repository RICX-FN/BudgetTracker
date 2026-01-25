import { useState, useEffect } from "react";
import axios from "axios";
import { Modal } from "../components/Modal";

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
  "bg-blue-500",
  "bg-purple-500",
  "bg-pink-500",
  "bg-red-500",
  "bg-yellow-500",
  "bg-green-500",
  "bg-indigo-500",
  "bg-cyan-500",
];

const getCorNome = (cor: string) => {
  const nomes: { [key: string]: string } = {
    "bg-blue-500": "Azul",
    "bg-purple-500": "Roxo",
    "bg-pink-500": "Rosa",
    "bg-red-500": "Vermelho",
    "bg-yellow-500": "Amarelo",
    "bg-green-500": "Verde",
    "bg-indigo-500": "Índigo",
    "bg-cyan-500": "Ciano",
  };
  return nomes[cor] || cor;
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

  const handleAddCarteira = async (e: React.FormEvent) => {
    e.preventDefault();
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

  const handleAddOperacao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCarteira) return;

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

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <p className="text-white text-xl">Carregando...</p>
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
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">Budget Tracker</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-400">{currentUser.name}</span>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto px-8 py-8 max-w-7xl">
        {error && (
          <div className="bg-red-500 bg-opacity-20 border border-red-500 rounded-lg p-4 mb-6">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Cartões - Lateral Esquerda */}
          <div className="lg:col-span-1">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white">Minhas carteiras</h2>
              <button
                onClick={() => setShowAddCarteira(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm"
              >
                +
              </button>
            </div>
            <div className="space-y-4">
              {carteiras.map((carteira) => (
                <button
                  key={carteira.id}
                  onClick={() => setSelectedCarteira(carteira)}
                  className={`w-full text-left transition transform hover:scale-105 ${selectedCarteira?.id === carteira.id ? "ring-2 ring-blue-500 rounded-lg" : ""
                    }`}
                >
                  <div
                    className={`${carteira.cor} bg-opacity-90 rounded-xl p-6 text-white shadow-lg relative overflow-hidden h-48 flex flex-col justify-between`}
                  >
                    {/* Decoração de fundo do cartão */}
                    <div className="absolute top-0 right-0 opacity-10 text-6xl font-bold">♦</div>



                    {/* Nome do Cartão */}
                    <div className="relative z-10">
                      <p className="text-sm opacity-80">Carteira</p>
                      <p className="text-xl font-bold mt-1">
                        {carteira.nome_carteira.toUpperCase()}
                      </p>
                    </div>

                    {/* Número fictício e informações do cartão */}
                    <div className="relative z-10">
                      <p className="text-lg tracking-wider font-mono">
                        0900 3283 2232 000
                      </p>
                      <div className="flex justify-between items-end mt-4">
                        <div>
                          <p className="text-xs opacity-80">Titular</p>
                          <p className="font-semibold text-sm">João Pedro Amado</p>
                        </div>
                        <div>
                          <p className="text-xs opacity-80">Validade</p>
                          <p className="font-semibold text-sm">02/25</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Conteúdo Principal - Direita */}
          {selectedCarteira && (
            <div className="lg:col-span-3">
              {/* Título e Saldo */}
              <div className="mb-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-3xl font-bold text-white">
                      {selectedCarteira.nome_carteira}
                    </h2>
                    <p className="text-gray-400 mt-1">
                      Cartões: {carteiras.length}
                    </p>
                  </div>
                  <div className="text-right">
                    <button
                      onClick={() => setShowUpdateSaldo(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm mb-2 block"
                    >
                      Atualizar Saldo
                    </button>
                    <p className="text-gray-400 text-sm">SALDO:</p>
                    <p className="text-2xl font-bold text-white">
                      ${Number(selectedCarteira.saldo).toFixed(2)}kz
                    </p>
                  </div>
                </div>
              </div>

              {/* Seção Adicionar Operação */}
              <div className="border-2 border-gray-600 rounded-lg p-6 mb-8 bg-gray-900 bg-opacity-50">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Adicionar uma operação
                </h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setShowAddOperacao(true);
                  }}
                  className="space-y-4"
                >
                  <div>
                    <input
                      type="text"
                      placeholder="Descrição"
                      required
                      value={operacaoForm.descricao}
                      onChange={(e) =>
                        setOperacaoForm({
                          ...operacaoForm,
                          descricao: e.target.value,
                        })
                      }
                      className="w-full px-5 py-4 text-lg bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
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
                      className="w-full px-5 py-4 text-lg bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setOperacaoForm({
                          ...operacaoForm,
                          tipo: "despesa",
                        });
                        setShowAddOperacao(true);
                      }}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold"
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
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold"
                    >
                      Adicionar
                    </button>
                  </div>
                </form>
              </div>

              {/* Tabela de Operações */}
              <div>
                {selectedCarteira.operacoes && selectedCarteira.operacoes.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-800 text-gray-300 border-b border-gray-600">
                        <tr>
                          <th className="px-4 py-3 text-left">Descrição</th>
                          <th className="px-4 py-3 text-left">Valor</th>
                          <th className="px-4 py-3 text-left">Data</th>
                          <th className="px-4 py-3 text-center">Ação</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-700">
                        {selectedCarteira.operacoes.map((operacao) => (
                          <tr
                            key={operacao.id}
                            className="bg-gray-800 hover:bg-gray-700 transition"
                          >
                            <td className="px-4 py-3">
                              <p className="font-semibold text-white">
                                {operacao.descricao}
                              </p>
                            </td>
                            <td
                              className={`px-4 py-3 font-semibold ${operacao.tipo === "despesa"
                                  ? "text-red-400"
                                  : "text-green-400"
                                }`}
                            >
                              {operacao.tipo === "despesa" ? "- " : "+ "}
                              {Number(operacao.valor).toFixed(2)}
                            </td>
                            <td className="px-4 py-3 text-gray-400">
                              {new Date(operacao.data).toLocaleDateString(
                                "pt-PT"
                              )}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <button
                                onClick={() =>
                                  handleDeleteOperacao(operacao.id)
                                }
                                className="text-red-400 hover:text-red-300 font-bold"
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
                  <p className="text-gray-400 text-center py-8">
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
        <form onSubmit={handleAddCarteira} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Nome do Cartão
            </label>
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
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="ex: Cartão do Banco"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Cor do Cartão
            </label>
            <div className="grid grid-cols-4 gap-2">
              {cores.map((cor) => (
                <button
                  key={cor}
                  type="button"
                  onClick={() =>
                    setCarteiraForm({ ...carteiraForm, cor })
                  }
                  className={`h-10 ${cor} rounded-lg border-2 ${carteiraForm.cor === cor
                    ? "border-white"
                    : "border-transparent"
                    }`}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Saldo Inicial
            </label>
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
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded mt-4"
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
        <form onSubmit={handleAddOperacao} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Título
            </label>
            <input
              type="text"
              required
              value={operacaoForm.title}
              onChange={(e) =>
                setOperacaoForm({ ...operacaoForm, title: e.target.value })
              }
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="ex: Salário"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Descrição
            </label>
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
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="ex: Salário mensal"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Valor
            </label>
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
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
            />
          </div>

          <button
            type="submit"
            className={`w-full ${operacaoForm.tipo === "receita"
              ? "bg-green-600 hover:bg-green-700"
              : "bg-red-600 hover:bg-red-700"
              } text-white font-semibold py-2 px-4 rounded mt-4`}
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
        <form onSubmit={handleUpdateSaldo} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Novo Saldo
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={novoSaldo}
              onChange={(e) => setNovoSaldo(parseFloat(e.target.value))}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded mt-4"
          >
            Atualizar
          </button>
        </form>
      </Modal>
    </div>
  );
};
