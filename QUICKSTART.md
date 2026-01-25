# 🚀 Guia de Início Rápido - Budget Tracker

## 📋 Pré-requisitos

- Node.js 18+ instalado
- npm ou yarn
- PostgreSQL rodando (ou use Docker)
- Um navegador moderno

## ⚡ Opção 1: Iniciar com Docker (Recomendado)

```bash
# 1. Inicie o banco de dados
docker-compose up -d

# 2. Navegue até o backend
cd backend

# 3. Configure as variáveis de ambiente
cp .env.example .env
# Edite .env com suas configurações

# 4. Execute as migrações
npx prisma migrate dev

# 5. Inicie o servidor
npm run dev
```

Agora em outro terminal:

```bash
# 6. Navegue até o frontend
cd frontend

# 7. Inicie o servidor de desenvolvimento
npm run dev
```

Abra http://localhost:5173 no seu navegador!

## ⚡ Opção 2: Iniciar com Banco de Dados Local

### Backend Setup:

```bash
cd backend

# Instalar dependências
npm install

# Configure .env com sua conexão PostgreSQL
# Exemplo:
# DATABASE_URL="postgresql://user:password@localhost:5432/budget_tracker"

# Executar migrações
npx prisma migrate dev --name init

# Iniciar o servidor
npm run dev
```

### Frontend Setup:

Em outro terminal:

```bash
cd frontend

# Instalar dependências
npm install

# Iniciar o servidor de desenvolvimento
npm run dev
```

## 🎯 Primeira Utilização

1. **Acesse** http://localhost:5173
2. **Crie uma conta** clicando em "Registrar aqui"
3. **Preencha** seus dados (Email, Senha, Nome)
4. **Clique** em "Registrar"
5. **Você será redirecionado** para o Dashboard
6. **Crie sua primeira carteira** clicando em "+ Adicionar Cartão"
7. **Escolha** um nome, cor e saldo inicial
8. **Adicione operações** clicando em "+ Adicionar" ou "- Remover"

## 📱 Funcionalidades Principais

### 💳 Carteiras

- Crie múltiplas carteiras com cores diferentes
- Cada carteira rastreia seu próprio saldo
- Veja um resumo de todas as carteiras no dashboard

### 📊 Operações

- **Receitas (Verde)**: Adicione dinheiro à carteira
- **Despesas (Vermelho)**: Registre gastos
- Cada operação mostra descrição, valor e data
- Remova operações se necessário

### 💰 Gestão de Saldo

- Atualize o saldo da carteira manualmente
- O saldo é atualizado automaticamente com receitas e despesas

## 🔒 Autenticação

O aplicativo usa JWT (JSON Web Tokens) para autenticação:

- Seu token é armazenado no localStorage
- Você será desconectado se sair do navegador
- Rotas protegidas redirecionam para login se não autenticado

## 🛠️ Desenvolvedor

### Backend Structure:

```
backend/
├── src/
│   ├── controllers/      # Lógica de requisição/resposta
│   ├── services/         # Lógica de negócio
│   ├── repositories/     # Acesso ao banco de dados
│   ├── routes/           # Definição de rotas
│   ├── middleware/       # Autenticação, etc
│   ├── schemas/          # Validação com Zod
│   ├── utils/            # Funções auxiliares
│   └── app.ts            # Configuração do Express
├── prisma/
│   └── schema.prisma     # Definição do banco de dados
└── package.json
```

### Frontend Structure:

```
frontend/
├── src/
│   ├── pages/            # Páginas (Login, Dashboard)
│   ├── components/       # Componentes reutilizáveis
│   ├── App.tsx           # Roteamento
│   ├── main.tsx          # Entry point
│   └── index.css         # Estilos globais
└── package.json
```

## 🔗 Endpoints da API

**Autenticação:**

- `POST /api/auth/register` - Registrar
- `POST /api/auth/login` - Fazer login

**Carteiras:**

- `GET /api/carteiras` - Listar minhas carteiras
- `POST /api/carteiras` - Criar carteira
- `PATCH /api/carteiras/:id/saldo` - Atualizar saldo

**Operações:**

- `POST /api/operacoes` - Criar operação
- `DELETE /api/operacoes/:id` - Deletar operação

## 🐛 Troubleshooting

### "Erro ao conectar ao banco de dados"

- Verifique se PostgreSQL está rodando
- Verifique a variável DATABASE_URL em .env

### "CORS Error"

- Certifique-se que o backend está rodando em http://localhost:3333
- Verifique VITE_API_URL no .env.local do frontend

### "Porta já está em uso"

- Backend: Altere PORT em .env
- Frontend: Vite usará a próxima porta disponível

## 📚 Documentação Completa

Veja [README.md](./README.md) para documentação técnica completa.

## 💡 Dicas

- Use o DevTools do navegador para ver requisições (Ctrl+Shift+I)
- Verifique os logs do terminal para erros do servidor
- Limpe o cache do navegador se tiver problemas estranhos

---

**Boa sorte! 🎉**
