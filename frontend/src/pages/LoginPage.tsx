import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  HandCoins,
  Layers,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { authApi, extractApiError } from "../services/api";

export const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await authApi.login(loginData);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(extractApiError(err, "Erro ao fazer login"));
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (registerData.password !== registerData.confirmPassword) {
      setError("As senhas não coincidem");
      return;
    }

    setLoading(true);

    try {
      const response = await authApi.register({
        name: registerData.name,
        email: registerData.email,
        password: registerData.password,
      });
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(extractApiError(err, "Erro ao registrar conta"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 relative overflow-hidden flex items-center justify-center p-4 sm:p-6">
      {/* Ambient Background Glows */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-24 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Showcase Panel */}
        <div className="hidden lg:flex lg:col-span-6 flex-col gap-7 pr-4">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/25 w-fit">
            <Wallet className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-semibold text-indigo-300 tracking-wide">
              Btracky • Controle Financeiro Inteligente
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="text-4xl font-extrabold tracking-tight text-white leading-tight">
              Domine suas contas, categorias e dívidas em um só lugar.
            </h1>
            <p className="text-slate-400 text-base leading-relaxed">
              Organize seu saldo por atividades como Casa, Treino ou Carro, acompanhe
              valores que outras pessoas lhe devem e tenha clareza total do seu
              patrimônio.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5">
            <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-4 flex items-start gap-3.5 backdrop-blur-md">
              <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-400 shrink-0">
                <HandCoins className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  Gestão de Valores em Dívida
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Conta com 400.000 Kz e 30.000 Kz a receber? Acompanhe o saldo real
                  e o valor projetado na hora.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-4 flex items-start gap-3.5 backdrop-blur-md">
              <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  Categorias Criadas por Você
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Defina seus próprios orçamentos para cada área da sua vida e
                  acompanhe o progresso em tempo real.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-4 flex items-start gap-3.5 backdrop-blur-md">
              <div className="p-2.5 rounded-xl bg-indigo-500/15 text-indigo-400 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  Multi-contas e Transações Seguras
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Atualizações atômicas de saldo e isolamento completo por usuário.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-6 w-full max-w-md mx-auto">
          <div className="rounded-3xl bg-slate-900/85 border border-white/10 shadow-2xl shadow-black/60 p-7 sm:p-8 backdrop-blur-xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                  <Wallet className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-white tracking-tight">
                    Btracky
                  </h2>
                  <p className="text-xs text-slate-400">
                    {isLogin ? "Acesse sua conta" : "Crie sua conta gratuita"}
                  </p>
                </div>
              </div>

              <div className="inline-flex rounded-xl bg-slate-950/80 border border-white/10 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(true);
                    setError("");
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    isLogin
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(false);
                    setError("");
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    !isLogin
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Criar conta
                </button>
              </div>
            </div>

            {error && (
              <div className="mb-5 rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300">
                {error}
              </div>
            )}

            <form
              onSubmit={isLogin ? handleLoginSubmit : handleRegisterSubmit}
              className="space-y-4"
            >
              {!isLogin && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Nome completo
                  </label>
                  <input
                    type="text"
                    required
                    value={registerData.name}
                    onChange={(e) =>
                      setRegisterData({ ...registerData, name: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/70 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Seu nome"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={isLogin ? loginData.email : registerData.email}
                  onChange={(e) =>
                    isLogin
                      ? setLoginData({ ...loginData, email: e.target.value })
                      : setRegisterData({ ...registerData, email: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/70 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="seu@email.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Senha
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={isLogin ? loginData.password : registerData.password}
                    onChange={(e) =>
                      isLogin
                        ? setLoginData({ ...loginData, password: e.target.value })
                        : setRegisterData({
                            ...registerData,
                            password: e.target.value,
                          })
                    }
                    className="w-full pl-4 pr-11 py-3 rounded-xl bg-slate-950/70 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white transition"
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {!isLogin && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Confirmar senha
                  </label>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={registerData.confirmPassword}
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        confirmPassword: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/70 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="••••••••"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-sm font-bold shadow-lg shadow-indigo-600/25 transition disabled:opacity-50"
              >
                {loading
                  ? "Processando..."
                  : isLogin
                    ? "Entrar no Painel"
                    : "Criar Minha Conta"}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
