# 🎨 Budget Tracker - Guia Visual de Funcionalidades

## 📺 Tela de Login

```
┌─────────────────────────────────────┐
│                                     │
│        🎯 Budget Tracker           │
│   Controle suas despesas com      │
│        facilidade                  │
│                                     │
│  ┌───────────────────────────────┐ │
│  │                               │ │
│  │  Email: user@email.com        │ │
│  │                               │ │
│  │  Senha: ••••••••              │ │
│  │                               │ │
│  │  [ Entrar ]                   │ │
│  │                               │ │
│  │  Não tem conta? Registrar     │ │
│  │                               │ │
│  └───────────────────────────────┘ │
│                                     │
└─────────────────────────────────────┘
```

### Funcionalidades:

- ✅ Alternância entre Login e Registro
- ✅ Validação de senhas
- ✅ Confirmação de senha no registro
- ✅ Mensagens de erro claras
- ✅ Redirecionamento automático

---

## 📊 Dashboard Principal

```
┌──────────────────────────────────────────────────────────────┐
│ Budget Tracker                           user@email.com [Logout]│
├──────────────────────────────────────────────────────────────┤
│                                                                │
│ [+ Adicionar Cartão]                                         │
│                                                                │
│ ┌────────────────────────────┐ ┌────────────────────────────┐│
│ │  Minhas Carteiras          │ │ 🏦 Carteira Empresarial   ││
│ │                            │ │    Azul                    ││
│ │ [🔵 Carteira Empresarial] │ │    Saldo: $1.050,00        ││
│ │    Saldo: $1.050,00        │ │                            ││
│ │                            │ │ [Atualizar Saldo]          ││
│ │ [🟢 Carteira Pessoal]      │ │ [+ Adicionar]  [- Remover] ││
│ │    Saldo: $500,50          │ │                            ││
│ │                            │ │ Operações Recentes:        ││
│ │ [🟣 Poupança]             │ │ ┌──────────────────────────┐││
│ │    Saldo: $5.234,99        │ │ │ Descrição   │ Valor │Data││
│ │                            │ │ ├──────────────────────────┤││
│ │                            │ │ │ Almoço      │-2.500│20/02││
│ │                            │ │ │ Salário     │+50k  │10/02││
│ │                            │ │ │             │      │    ││
│ │                            │ │ └──────────────────────────┘││
│ │                            │ │                            ││
│ └────────────────────────────┘ └────────────────────────────┘│
│                                                                │
└──────────────────────────────────────────────────────────────┘
```

### Funcionalidades:

- ✅ Selector de carteiras à esquerda
- ✅ Detalhes da carteira selecionada
- ✅ Saldo em destaque grande
- ✅ Botões de ação (Atualizar, Adicionar, Remover)
- ✅ Tabela de operações com cores
- ✅ Logout rápido

---

## 🎨 Modal: Adicionar Cartão

```
┌────────────────────────────────┐
│ Adicionar Novo Cartão       ✕ │
├────────────────────────────────┤
│                                │
│ Nome do Cartão:               │
│ ┌──────────────────────────┐  │
│ │ Meu Cartão Banco        │  │
│ └──────────────────────────┘  │
│                                │
│ Cor do Cartão:                │
│ [🔵][🟣][🩷][🔴][🟡][🟢][🔷][🔵]│
│                                │
│ Saldo Inicial:                │
│ ┌──────────────────────────┐  │
│ │ 1000.00                 │  │
│ └──────────────────────────┘  │
│                                │
│         [ Criar Cartão ]       │
│                                │
└────────────────────────────────┘
```

### Funcionalidades:

- ✅ Campo de nome obrigatório
- ✅ Seletor de 8 cores
- ✅ Campo de saldo inicial
- ✅ Validação de formulário
- ✅ Botão criar com loading

---

## 🟢 Modal: Adicionar Receita

```
┌────────────────────────────────┐
│ Adicionar Receita           ✕ │
├────────────────────────────────┤
│                                │
│ Título:                       │
│ ┌──────────────────────────┐  │
│ │ Salário                 │  │
│ └──────────────────────────┘  │
│                                │
│ Descrição:                    │
│ ┌──────────────────────────┐  │
│ │ Salário mensal Jan/2026 │  │
│ └──────────────────────────┘  │
│                                │
│ Valor:                        │
│ ┌──────────────────────────┐  │
│ │ 5000.00                 │  │
│ └──────────────────────────┘  │
│                                │
│    [ ✓ Adicionar (verde) ]     │
│                                │
└────────────────────────────────┘
```

### Funcionalidades:

- ✅ Campos: Título, Descrição, Valor
- ✅ Data automática (hoje)
- ✅ Tipo pré-selecionado (receita/despesa)
- ✅ Validação obrigatória
- ✅ Saldo atualiza automaticamente

---

## 🔴 Modal: Registrar Despesa

```
┌────────────────────────────────┐
│ Registrar Despesa           ✕ │
├────────────────────────────────┤
│                                │
│ Título:                       │
│ ┌──────────────────────────┐  │
│ │ Almoço                  │  │
│ └──────────────────────────┘  │
│                                │
│ Descrição:                    │
│ ┌──────────────────────────┐  │
│ │ Almoço no restaurante   │  │
│ └──────────────────────────┘  │
│                                │
│ Valor:                        │
│ ┌──────────────────────────┐  │
│ │ 25.50                   │  │
│ └──────────────────────────┘  │
│                                │
│   [ ✗ Remover (vermelho) ]    │
│                                │
└────────────────────────────────┘
```

### Funcionalidades:

- ✅ Mesmos campos que receita
- ✅ Tipo = despesa
- ✅ Saldo diminui
- ✅ Registro em vermelho na tabela

---

## 💰 Modal: Atualizar Saldo

```
┌────────────────────────────────┐
│ Atualizar Saldo             ✕ │
├────────────────────────────────┤
│                                │
│ Novo Saldo:                   │
│ ┌──────────────────────────┐  │
│ │ 1050.00                 │  │
│ └──────────────────────────┘  │
│                                │
│      [ Atualizar ]             │
│                                │
└────────────────────────────────┘
```

### Funcionalidades:

- ✅ Define saldo diretamente
- ✅ Ignora operações (substitui)
- ✅ Útil para acertos manuais
- ✅ Validação numérica

---

## 📊 Tabela de Operações

```
┌──────────────────────────────────────────────────────┐
│ Descrição           │ Valor      │ Data    │ Ação   │
├──────────────────────────────────────────────────────┤
│ Almoço do Antonio   │ - 2.500    │ 20/02   │  ✕    │ ← Despesa (vermelho)
│ Título: Almoço      │            │         │        │
├──────────────────────────────────────────────────────┤
│ Devolução dos valores (adriano) │ + 50.000│10/02   │  ✕    │ ← Receita (verde)
│ Título: Devolução   │            │         │        │
├──────────────────────────────────────────────────────┤
│                                                      │
└──────────────────────────────────────────────────────┘
```

### Funcionalidades:

- ✅ Ordenação por data (recente primeiro)
- ✅ Cores: Vermelho (despesa), Verde (receita)
- ✅ Hover mostra cursor de delete
- ✅ Confirmação antes de deletar

---

## 🎯 Fluxo Completo do Usuário

```
1. ACESSAR
   └─ http://localhost:5173

2. LOGIN/REGISTRAR
   ├─ Primeira vez: Clique "Registrar aqui"
   ├─ Preencha: Email, Senha, Nome
   └─ Clique "Registrar"

3. DASHBOARD
   └─ Redirecionado automaticamente

4. CRIAR CARTEIRA
   ├─ Clique "+ Adicionar Cartão"
   ├─ Preencha dados
   ├─ Escolha cor
   └─ Clique "Criar Cartão"

5. VER CARTEIRA
   ├─ Carteira aparece na esquerda
   └─ Clique para selecionar

6. ADICIONAR RECEITA
   ├─ Clique "+ Adicionar" (verde)
   ├─ Preencha: Título, Descrição, Valor
   ├─ Clique "Adicionar"
   └─ Saldo aumenta! ✓

7. REGISTRAR DESPESA
   ├─ Clique "- Remover" (vermelho)
   ├─ Preencha: Título, Descrição, Valor
   ├─ Clique "Remover"
   └─ Saldo diminui! ✓

8. VER HISTÓRICO
   └─ Veja tabela com cores destacadas

9. DELETAR OPERAÇÃO
   ├─ Clique ✕ na tabela
   ├─ Confirme
   └─ Saldo revertido! ✓

10. LOGOUT
    └─ Clique botão logout (canto superior)
```

---

## 🎨 Paleta de Cores

```
Carteiras:
🔵 Azul (#3b82f6)
🟣 Roxo (#a855f7)
🩷 Rosa (#ec4899)
🔴 Vermelho (#ef4444)
🟡 Amarelo (#eab308)
🟢 Verde (#22c55e)
🔷 Índigo (#6366f1)
🔵 Ciano (#06b6d4)

Interface:
⬛ Background: #1111116 (gray-900)
🟦 Cards: #1f2937 (gray-800)
⚪ Texto principal: #ffffff (white)
🟨 Texto secundário: #9ca3af (gray-400)

Destaque:
🟢 Receita: #22c55e (green-500)
🔴 Despesa: #ef4444 (red-500)
🔵 Ações: #2563eb (blue-600)
```

---

## 💾 Dados Salvos

```
LocalStorage:
├─ token → JWT do usuário
└─ user → { id, email, name }

Banco de Dados:
├─ Users
│  └─ id, email, name, password
├─ Carteiras
│  └─ id, nome_carteira, cor, saldo, userId
└─ Operacoes
   └─ id, title, descricao, valor, tipo, carteiraId, data
```

---

## ✨ Recursos Especiais

### ✅ Validações

- Email deve ser válido
- Senha deve ter força (uppercase, números)
- Nomes não podem estar vazios
- Valores devem ser positivos
- Carteira deve existir

### ✅ Segurança

- Senhas criptografadas
- JWT com expiração
- Middleware de autenticação
- Validação de entrada com Zod
- Cascade delete (deleteção em cascata)

### ✅ UX

- Loading states em botões
- Mensagens de erro claras
- Confirmação antes de deletar
- Transições suaves
- Design responsivo
- Theme escuro confortável

---

## 🚀 Performance

- ✅ Frontend: React 19 (otimizado)
- ✅ Backend: Express (rápido)
- ✅ Banco: PostgreSQL (escalável)
- ✅ Caching: LocalStorage para token
- ✅ Queries otimizadas com Prisma

---

## 📱 Responsivo

```
Desktop:  Tela cheia com 3 colunas
          (carteiras | detalhes | operações)

Tablet:   2 colunas ou full width
          (carteiras acima de detalhes)

Mobile:   Coluna única
          (carteiras → detalhes → operações)
```

---

Desenvolvido com ❤️ usando React, Node.js e TypeScript!
