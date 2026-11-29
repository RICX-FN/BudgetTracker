# Relatório de Sprint — BudgetTracker (Btracky)

Este relatório documenta todas as correções de rotas, melhorias de arquitetura, novas funcionalidades de negócio e a refatoração completa de interface aplicadas no **Backend** e no **Frontend** conforme especificado em `plan.md`.

---

## 1. Correção de Rotas, Segurança e Bugs Críticos (Backend & Integração)

### 1.1. Problemas Identificados no Código Original
1. **Quebra de comunicação Frontend → Backend (`VITE_API_URL`)**:
   - O diretório `frontend/` não possuía arquivo `.env`, e as páginas `LoginPage.tsx` e `Dashboard.tsx` concatenavam `${API_URL}api/...`, gerando chamadas inválidas (`undefinedapi/...`).
2. **Ausência de verificação de posse (Ownership / Autorização)**:
   - As rotas de `Carteira` (`GET /:id`, `PUT /:id`, `PATCH /:id/saldo`, `DELETE /:id`) e `Operacao` (`POST /`, `GET /:carteiraId`, `DELETE /:id`) não validavam se o recurso pertencia ao `req.userId` autenticado.
3. **Atualizações de saldo não atômicas**:
   - Criar ou deletar uma operação atualizava a tabela `Operacao` e depois `Carteira` em queries separadas, sem transação (`$transaction`).
4. **Serialização de `Decimal` e bugs de cálculo**:
   - O Prisma retorna campos `Decimal` como string no JSON; no frontend antigo, `selectedCarteira.saldo + valor` fazia concatenação de strings.
   - Campos numéricos vazios geravam `NaN` no payload JSON.
5. **Validação e tratamento de erros inconsistentes**:
   - Erros de validação do Zod eram devolvidos como string JSON bruta; parâmetros `:id` não numéricos geravam erros internos do Prisma; não havia tratamento global de 404/500 nem rota de healthcheck.
   - `OperacaoService.criarOperacao` aceitava valores negativos e não possuía endpoint de edição (`PUT /api/operacoes/:id`) nem listagem geral (`GET /api/operacoes`).
6. **Truncamento de operações e perda de seleção**:
   - `CarteiraRepository.findByUserId` limitava `operacoes` com `take: 5`, impedindo visualizar o histórico completo.
   - Cada recarregamento no dashboard resetava a carteira selecionada para a primeira da lista.
7. **Múltiplas instâncias de `PrismaClient` e leitura prematura de `JWT_SECRET`**:
   - Cada repositório instanciava um `PrismaClient` independente (desperdiçando conexões no pooler do Supabase).
   - `jwt.ts` lia `process.env.JWT_SECRET` no carregamento do módulo.

### 1.2. Correções Aplicadas no Backend
- **Singleton Prisma**: criado [`backend/src/utils/prisma.ts`](backend/src/utils/prisma.ts) compartilhado por todos os repositórios.
- **Padronização de Erros & IDs**: criado [`backend/src/utils/errors.ts`](backend/src/utils/errors.ts) com `AppError`, `parsePositiveInt` e `handleControllerError` (tratando `AppError`, `ZodError` e status HTTP semânticos `400`, `401`, `403`, `404`, `409`).
- **JWT Seguro**: atualizado [`backend/src/utils/jwt.ts`](backend/src/utils/jwt.ts) para ler `JWT_SECRET` dinamicamente e validar configuração.
- **Schemas Zod Completos**: limpo [`backend/src/schemas/auth.schemas.ts`](backend/src/schemas/auth.schemas.ts) e criado [`backend/src/schemas/finance.schemas.ts`](backend/src/schemas/finance.schemas.ts) cobrindo carteiras, operações, categorias e dívidas (incluindo coerção numérica segura e bloqueio de valores `<= 0` onde aplicável).
- **CORS, Healthcheck e Handlers Globais**: atualizado [`backend/src/app.ts`](backend/src/app.ts) com suporte a múltiplas origens no CORS, endpoint `GET /api/health`, handler `404` JSON e middleware global de erro.
- **Ownership & Transações Atômicas**:
  - [`backend/src/services/carteira.service.ts`](backend/src/services/carteira.service.ts): verificação estrita de `carteira.userId === userId` e enriquecimento com `resumo` (`saldoAtual`, `totalAReceber`, `totalAPagar`, `saldoProjetado`, `totalAlocado`, `saldoLivre`).
  - [`backend/src/services/operacao.service.ts`](backend/src/services/operacao.service.ts): verificação de posse em todas as operações, suporte a `categoriaId`, operações atômicas com `prisma.$transaction`, e novos endpoints `GET /api/operacoes`, `GET /api/operacoes/carteira/:carteiraId` e `PUT /api/operacoes/:id`.

---

## 2. Novas Features Implementadas (Banco de Dados, Backend & Frontend)

### 2.1. Gestão de Valores em Dívida na Conta Bancária (`Divida`)
Permite registrar valores devidos por terceiros (ex.: conta bancária com **400.000,00 Kz** e alguém devendo **30.000,00 Kz**) ou valores a pagar vinculados à conta:
- **Modelo Prisma `Divida`** ([`backend/prisma/schema.prisma`](backend/prisma/schema.prisma)): campos `devedor`, `descricao`, `valor`, `tipo` (`"a_receber"` | `"a_pagar"`), `status` (`"pendente"` | `"quitada"`), `dataVencimento`, `dataQuitacao`, `carteiraId` e `userId`.
- **API `/api/dividas`** ([`backend/src/routes/divida.routes.ts`](backend/src/routes/divida.routes.ts)):
  - `GET /api/dividas` (filtros por `carteiraId`, `status`, `tipo`)
  - `POST /api/dividas`
  - `PUT /api/dividas/:id`
  - `PATCH /api/dividas/:id/quitar` e `PATCH /api/dividas/:id/concluir` (botão **Concluir** na interface: se `a_receber`, acrescenta ao saldo/patrimônio da conta; se `a_pagar`, reduz o valor da conta após a devolução, de forma transacional)
  - `DELETE /api/dividas/:id`

### 2.3. Movimentos com Status Pendente (`pending` / `pendente`)
Permite registrar entradas ou saídas que ainda não refletiram na conta (ex.: transferência recebida hoje que só cai amanhã, ou aplicação em poupança aguardando confirmação):
- **Banco & API**: campos `status` (`"concluida"` | `"pendente"`, aceitando `"pending"` na API) e `dataEfetivacao` em `Operacao` ([`backend/prisma/schema.prisma`](backend/prisma/schema.prisma)), com endpoints `PATCH /api/operacoes/:id/confirmar` e `PATCH /api/operacoes/:id/concluir`.
- **Regra de Saldo**: movimentos com status `"pendente"` **não alteram** `carteira.saldo` nem o gasto efetivo das categorias até o usuário clicar em **Concluir** na tabela de movimentações ([`frontend/src/components/OperationsSection.tsx`](frontend/src/components/OperationsSection.tsx)).
- **Interface**: seletor de status no modal de operação, filtro dedicado (*Todos*, *Concluídos*, *Pendentes*), banner informativo e botão rápido **Concluir** para declarar que o valor chegou/refletiu.
- **Visão no Frontend** ([`frontend/src/components/DebtsPanel.tsx`](frontend/src/components/DebtsPanel.tsx)):
  - Painel de projeção clara: `Saldo Atual na Conta + A Receber - A Pagar = Total Projetado`.
  - Badge de valores em dívida diretamente no cartão da conta (`WalletCard`) e no card executivo (`SummaryKPIs`).

### 2.2. Organização de Valores por Categorias Criadas pelo Usuário (`Categoria`)
Permite organizar os valores da conta por atividades (ex.: *Casa, Entretenimento, Treino, Carro*) com **criação 100% personalizada pelo próprio usuário**:
- **Modelo Prisma `Categoria`** ([`backend/prisma/schema.prisma`](backend/prisma/schema.prisma)): campos `nome`, `cor`, `icone`, `valorAlocado`, `userId`, `carteiraId` (opcional para vincular à conta específica ou global) e relação com `Operacao` (`categoriaId` com `onDelete: SetNull`).
- **API `/api/categorias`** ([`backend/src/routes/categoria.routes.ts`](backend/src/routes/categoria.routes.ts)):
  - `GET /api/categorias` (retorna totais calculados: `totalGasto`, `totalReceitas`, `saldoRestante`, `percentualUtilizado`, `operacoesCount`)
  - `POST /api/categorias` (com proteção contra nomes duplicados)
  - `PUT /api/categorias/:id`
  - `PATCH /api/categorias/:id/alocar` (ajuste rápido do orçamento reservado)
  - `DELETE /api/categorias/:id`
- **Visão no Frontend** ([`frontend/src/components/CategoriesPanel.tsx`](frontend/src/components/CategoriesPanel.tsx)):
  - Barra segmentada mostrando a distribuição do saldo da conta entre as categorias criadas vs. **Saldo Livre não alocado**.
  - Cards por categoria com ícone customizável, cor, reservado, gasto, disponível e barra de progresso com alerta visual (verde, âmbar, vermelho).
  - Integração direta com o formulário e tabela de operações para vincular e filtrar gastos por categoria.

---

## 3. Refatoração Moderna e Profissional do Frontend

- **Stack Visual**: Tailwind CSS v4 (`@tailwindcss/vite`) + `lucide-react` + tipografia `Plus Jakarta Sans` e `JetBrains Mono` (`tabular-nums`) em tema escuro fintech.
- **Cliente HTTP Centralizado**: [`frontend/src/services/api.ts`](frontend/src/services/api.ts) com normalização automática da URL base, injeção de Bearer Token, tratamento de sessão expirada (`401`) e tipagem completa (`authApi`, `carteirasApi`, `operacoesApi`, `categoriasApi`, `dividasApi`).
- **Configuração de Ambiente & Proxy**: adicionados [`frontend/.env`](frontend/.env), [`frontend/.env.example`](frontend/.env.example) e proxy `/api` em [`frontend/vite.config.ts`](frontend/vite.config.ts).
- **Arquitetura Modular de Componentes**:
  - [`frontend/src/pages/LoginPage.tsx`](frontend/src/pages/LoginPage.tsx): tela dividida moderna com destaques das funcionalidades, alternância Login/Cadastro e visibilidade de senha.
  - [`frontend/src/pages/Dashboard.tsx`](frontend/src/pages/Dashboard.tsx): cabeçalho fixo com patrimônio consolidado, sidebar com cartões interativos, KPIs resumidos e navegação por abas (*Operações*, *Categorias & Atividades*, *Valores em Dívida*).
  - [`frontend/src/components/WalletCard.tsx`](frontend/src/components/WalletCard.tsx): cartões bancários estilizados com edição/exclusão e indicador de dívidas a receber.
  - [`frontend/src/components/SummaryKPIs.tsx`](frontend/src/components/SummaryKPIs.tsx): 4 KPIs executivos com atualização de saldo e navegação rápida.
  - [`frontend/src/components/OperationsSection.tsx`](frontend/src/components/OperationsSection.tsx): busca em tempo real, filtros por tipo e categoria, criação/edição/exclusão com confirmação visual.
  - [`frontend/src/components/Modal.tsx`](frontend/src/components/Modal.tsx), [`frontend/src/components/ConfirmModal.tsx`](frontend/src/components/ConfirmModal.tsx) e [`frontend/src/components/Toast.tsx`](frontend/src/components/Toast.tsx): substituição completa de `window.confirm` e alertas nativos por modais glassmórficos e notificações toast.

---

## 4. Migração de Banco e Verificações Executadas

- **Prisma Migrations**: aplicadas as migrações `20261129114340_add_categoria_divida` e `20261129122240_add_operacao_status_pending` no PostgreSQL (Supabase) e regenerado o `Prisma Client`.
- **Frontend Build & Lint**: `npm run build` (`tsc -b && vite build`) e `npm run lint` (`eslint .`) executados com saída `0` (sem erros ou warnings).
- **Backend Build**: `npm run build` (`tsc`) compilado com saída `0`.
- **Testes End-to-End (API Live em `dist/server.js`)**:
  - `GET /api/health` → `200` (`database: "connected"`)
  - `POST /api/auth/register` & `GET /api/auth/me` → `201` / `200`
  - `POST /api/carteiras` (`400000`) & validação de ID inválido (`GET /api/carteiras/abc`) → `201` / `400`
  - `POST /api/categorias` (*Casa* `150000`, *Treino* `30000`) & bloqueio de duplicata → `201` / `409`
  - `POST /api/dividas` (`30000` `a_receber`) & `GET /api/carteiras/:id` → resumo validado (`saldoAtual: 400000`, `totalAReceber: 30000`, `saldoProjetado: 430000`, `totalAlocado: 180000`, `saldoLivre: 220000`)
  - `POST /api/operacoes` (despesa `50000` vinculada a *Casa*), `GET /api/operacoes/carteira/:id` e `PUT /api/operacoes/:id` → `201` / `200`
  - `POST /api/operacoes` com `status: "pending"` (`50000` receita) → saldo mantido em `400000` e `receitasPendentes: 50000`; após `PATCH /api/operacoes/:id/confirmar`, status alterado para `concluida` e saldo atualizado para `450000`; exclusão de movimento pendente preserva saldo intacto.
  - `PATCH /api/dividas/:id/concluir` (`a_receber` `30000` → saldo `480000`; `a_pagar` `20000` → saldo `460000`) validado.

