import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/LoginPage.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3333/api";

interface LoginFormData {
  email: string;
  password: string;
}

interface RegisterFormData {
  email: string;
  password: string;
  name: string;
  confirmPassword: string;
}

export const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const [loginData, setLoginData] = useState<LoginFormData>({
    email: "",
    password: "",
  });

  const [registerData, setRegisterData] = useState<RegisterFormData>({
    email: "",
    password: "",
    name: "",
    confirmPassword: "",
  });

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/auth/login`, loginData);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao fazer login");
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
      const response = await axios.post(`${API_URL}/auth/register`, {
        email: registerData.email,
        password: registerData.password,
        name: registerData.name,
      });
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao registrar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <h1 className="login-title">Budget Tracker</h1>
            <p className="login-subtitle">Controle suas despesas com facilidade</p>
          </div>

          {error && (
            <div className="login-error">
              <p>{error}</p>
            </div>
          )}

          <form
            onSubmit={isLogin ? handleLoginSubmit : handleRegisterSubmit}
            className="login-form"
          >
            {!isLogin && (
              <div className="login-input-group">
                <label className="login-label">Nome</label>
                <input
                  type="text"
                  required
                  value={registerData.name}
                  onChange={(e) =>
                    setRegisterData({ ...registerData, name: e.target.value })
                  }
                  className="login-input"
                  placeholder="Seu nome"
                />
              </div>
            )}

            <div className="login-input-group">
              <label className="login-label">Email</label>
              <input
                type="email"
                required
                value={isLogin ? loginData.email : registerData.email}
                onChange={(e) =>
                  isLogin
                    ? setLoginData({ ...loginData, email: e.target.value })
                    : setRegisterData({
                      ...registerData,
                      email: e.target.value,
                    })
                }
                className="login-input"
                placeholder="seu@email.com"
              />
            </div>

            <div className="login-input-group">
              <label className="login-label">Senha</label>
              <input
                type="password"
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
                className="login-input"
                placeholder="••••••••"
              />
            </div>

            {!isLogin && (
              <div className="login-input-group">
                <label className="login-label">Confirmar Senha</label>
                <input
                  type="password"
                  required
                  value={registerData.confirmPassword}
                  onChange={(e) =>
                    setRegisterData({
                      ...registerData,
                      confirmPassword: e.target.value,
                    })
                  }
                  className="login-input"
                  placeholder="••••••••"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="login-submit-btn"
            >
              {loading
                ? "Carregando..."
                : isLogin
                  ? "Entrar"
                  : "Registrar"}
            </button>
          </form>

          <div className="login-footer">
            <p>
              {isLogin ? "Não tem conta?" : "Já tem conta?"}
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError("");
                }}
                className="login-toggle-btn"
              >
                {isLogin ? "Registrar aqui" : "Entrar"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
