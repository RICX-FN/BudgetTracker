export interface User {
  id: number;
  email: string;
  name: string;
}

export interface Categoria {
  id: number;
  nome: string;
  cor: string;
  icone: string;
  valorAlocado: number;
  userId: number;
  carteiraId: number | null;
  carteira?: {
    id: number;
    nome_carteira: string;
    cor: string;
  } | null;
  totalGasto?: number;
  totalReceitas?: number;
  saldoRestante?: number;
  percentualUtilizado?: number;
  operacoesCount?: number;
}

export interface Operacao {
  id: number;
  title: string;
  descricao: string;
  valor: number;
  tipo: "receita" | "despesa";
  status: "concluida" | "pendente";
  carteiraId: number;
  categoriaId?: number | null;
  categoria?: Categoria | null;
  data: string;
  dataEfetivacao?: string | null;
  createdAt?: string;
}

export interface Divida {
  id: number;
  devedor: string;
  descricao: string;
  valor: number;
  tipo: "a_receber" | "a_pagar";
  status: "pendente" | "quitada";
  dataVencimento?: string | null;
  dataQuitacao?: string | null;
  carteiraId: number;
  carteira?: {
    id: number;
    nome_carteira: string;
    cor: string;
  };
  createdAt: string;
}

export interface CarteiraResumo {
  saldoAtual: number;
  totalAReceber: number;
  totalAPagar: number;
  saldoProjetado: number;
  totalAlocado: number;
  saldoLivre: number;
  receitasPendentes?: number;
  despesasPendentes?: number;
  operacoesPendentesCount?: number;
}

export interface Carteira {
  id: number;
  nome_carteira: string;
  saldo: number;
  cor: string;
  operacoes: Operacao[];
  dividas?: Divida[];
  categorias?: Categoria[];
  resumo?: CarteiraResumo;
}
