import axios from "axios";
import type {
  Carteira,
  Categoria,
  Divida,
  Operacao,
  User,
} from "../types/finance";

function resolveBaseUrl(): string {
  const raw = import.meta.env.VITE_API_URL as string | undefined;
  if (!raw || raw.trim() === "") {
    return "/api";
  }
  const cleaned = raw.trim().replace(/\/+$/, "");
  return cleaned.endsWith("/api") ? cleaned : `${cleaned}/api`;
}

export const api = axios.create({
  baseURL: resolveBaseUrl(),
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url: string = error.config?.url || "";
      if (!url.includes("/auth/login") && !url.includes("/auth/register")) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        if (window.location.pathname !== "/") {
          window.location.href = "/";
        }
      }
    }
    return Promise.reject(error);
  }
);

export function extractApiError(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { error?: string; message?: string }
      | undefined;
    return data?.error || data?.message || error.message || fallback;
  }
  if (error instanceof Error) {
    return error.message || fallback;
  }
  return fallback;
}

export const authApi = {
  login: (payload: { email: string; password: string }) =>
    api.post<{ user: User; token: string }>("/auth/login", payload),
  register: (payload: { name: string; email: string; password: string }) =>
    api.post<{ user: User; token: string }>("/auth/register", payload),
  me: () => api.get<{ data: User }>("/auth/me"),
};

export const carteirasApi = {
  list: () => api.get<Carteira[]>("/carteiras"),
  get: (id: number) => api.get<Carteira>(`/carteiras/${id}`),
  create: (payload: { nome_carteira: string; cor: string; saldo: number }) =>
    api.post<Carteira>("/carteiras", payload),
  update: (
    id: number,
    payload: { nome_carteira?: string; cor?: string; saldo?: number }
  ) => api.put<Carteira>(`/carteiras/${id}`, payload),
  updateSaldo: (id: number, saldo: number) =>
    api.patch<Carteira>(`/carteiras/${id}/saldo`, { saldo }),
  remove: (id: number) => api.delete(`/carteiras/${id}`),
};

export const operacoesApi = {
  listByCarteira: (carteiraId: number) =>
    api.get<Operacao[]>(`/operacoes/carteira/${carteiraId}`),
  create: (payload: {
    title: string;
    descricao: string;
    valor: number;
    tipo: "receita" | "despesa";
    status?: "concluida" | "pendente";
    carteiraId: number;
    categoriaId?: number | null;
    data?: string;
  }) => api.post<Operacao>("/operacoes", payload),
  update: (
    id: number,
    payload: {
      title?: string;
      descricao?: string;
      valor?: number;
      tipo?: "receita" | "despesa";
      status?: "concluida" | "pendente";
      categoriaId?: number | null;
      data?: string;
    }
  ) => api.put<Operacao>(`/operacoes/${id}`, payload),
  confirmar: (id: number) =>
    api.patch<Operacao>(`/operacoes/${id}/confirmar`),
  remove: (id: number) => api.delete(`/operacoes/${id}`),
};

export const categoriasApi = {
  list: (carteiraId?: number) =>
    api.get<Categoria[]>("/categorias", {
      params: carteiraId ? { carteiraId } : undefined,
    }),
  create: (payload: {
    nome: string;
    cor: string;
    icone: string;
    valorAlocado: number;
    carteiraId?: number | null;
  }) => api.post<Categoria>("/categorias", payload),
  update: (
    id: number,
    payload: {
      nome?: string;
      cor?: string;
      icone?: string;
      valorAlocado?: number;
      carteiraId?: number | null;
    }
  ) => api.put<Categoria>(`/categorias/${id}`, payload),
  alocar: (id: number, valorAlocado: number) =>
    api.patch<Categoria>(`/categorias/${id}/alocar`, { valorAlocado }),
  remove: (id: number) => api.delete(`/categorias/${id}`),
};

export const dividasApi = {
  list: (params?: { carteiraId?: number; status?: string; tipo?: string }) =>
    api.get<Divida[]>("/dividas", { params }),
  create: (payload: {
    devedor: string;
    descricao: string;
    valor: number;
    tipo: "a_receber" | "a_pagar";
    carteiraId: number;
    dataVencimento?: string | null;
  }) => api.post<Divida>("/dividas", payload),
  update: (
    id: number,
    payload: {
      devedor?: string;
      descricao?: string;
      valor?: number;
      tipo?: "a_receber" | "a_pagar";
      carteiraId?: number;
      dataVencimento?: string | null;
    }
  ) => api.put<Divida>(`/dividas/${id}`, payload),
  quitar: (
    id: number,
    payload: { status: "pendente" | "quitada"; atualizarSaldo: boolean }
  ) => api.patch<Divida>(`/dividas/${id}/quitar`, payload),
  remove: (id: number) => api.delete(`/dividas/${id}`),
};
