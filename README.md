# 📊 Budget Tracker - Aplicação Completa

Um aplicativo de rastreamento de despesas com interface bonita e funcionalidades completas para controlar suas finanças.

## 🚀 Recursos

✅ **Autenticação**: Login e registro de usuários com JWT  
✅ **Múltiplas Carteiras**: Crie carteiras com cores personalizadas  
✅ **Rastreamento de Operações**: Registre receitas e despesas  
✅ **Atualização de Saldo**: Atualize o saldo conforme necessário  
✅ **Interface Responsiva**: Projeto moderno com Tailwind CSS  
✅ **Segurança**: Middleware de autenticação em todas as rotas protegidas

## 🛠️ Tech Stack

**Backend:**

- Node.js + Express
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT para autenticação

**Frontend:**

- React 19
- TypeScript
- Tailwind CSS v4
- React Router v6
- Axios para requisições HTTP

## 📦 Instalação

### Backend

```bash
cd backend
npm install
npx prisma migrate dev
npm run dev
```

O servidor rodará em `http://localhost:3333`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

A aplicação rodará em `http://localhost:5173`

## 🔐 Variáveis de Ambiente

### Backend (.env)

```
DATABASE_URL=seu_banco_de_dados
JWT_SECRET=sua_chave_secreta
PORT=3333
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env.local)

```
VITE_API_URL=http://localhost:3333/api
```

## 📚 API Endpoints

### Autenticação

- `POST /api/auth/register` - Registrar novo usuário
- `POST /api/auth/login` - Login de usuário

### Carteiras

- `GET /api/carteiras` - Obter todas as carteiras do usuário
- `POST /api/carteiras` - Criar nova carteira
- `GET /api/carteiras/:id` - Obter carteira específica
- `PUT /api/carteiras/:id` - Atualizar carteira
- `PATCH /api/carteiras/:id/saldo` - Atualizar saldo
- `DELETE /api/carteiras/:id` - Deletar carteira

### Operações

- `POST /api/operacoes` - Criar nova operação
- `GET /api/operacoes/:carteiraId` - Obter operações da carteira
- `DELETE /api/operacoes/:id` - Deletar operação

## 🎨 Cores de Carteira Disponíveis

- 🔵 Azul
- 🟣 Roxo
- 🩷 Rosa
- 🔴 Vermelho
- 🟡 Amarelo
- 🟢 Verde
- 🟦 Índigo
- 🔷 Ciano

## 📱 Funcionalidades UI

1. **Tela de Login**: Autenticação de usuários com opção de registrar nova conta
2. **Dashboard**: Vista geral de todas as carteiras
3. **Modal de Cartão**: Criar carteira com nome, cor e saldo inicial
4. **Modal de Operação**: Adicionar receita (verde) ou despesa (vermelho)
5. **Modal de Saldo**: Atualizar saldo da carteira
6. **Tabela de Operações**: Visualizar todas as transações com destaque de cor

## 🔄 Fluxo de Dados

```
Usuario faz Login → Obtém JWT Token
                ↓
        Acessa Dashboard
                ↓
    Cria/Seleciona Carteira
                ↓
    Adiciona Receitas/Despesas
                ↓
    Saldo atualizado automaticamente
```

## 🎯 Próximas Melhorias Sugeridas

- [ ] Socket.io para atualizações em tempo real
- [ ] Gráficos de despesas
- [ ] Categorias de operações
- [ ] Exportar relatórios em PDF
- [ ] Temas claro/escuro
- [ ] Notificações push
- [ ] Backup automático de dados

## 📝 Licença

ISC

## 👨‍💻 Desenvolvedor

Desenvolvido com ❤️ para controle de despesas pessoais
