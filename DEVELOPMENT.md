# 🔧 Guia de Desenvolvimento - Budget Tracker

## 🎯 Estrutura do Projeto

### Padrão de Camadas (Backend)

```
Request HTTP
    ↓
Route Handler (routes/*.ts)
    ↓
Controller (controllers/*.ts)
    ↓
Service (services/*.ts)
    ↓
Repository (repositories/*.ts)
    ↓
Prisma Client
    ↓
PostgreSQL Database
```

**Responsabilidades:**

1. **Routes** - Mapear endpoints HTTP
2. **Controllers** - Receber/responder requisições
3. **Services** - Lógica de negócio
4. **Repositories** - Acesso direto ao banco
5. **Schemas** - Validação com Zod

### Frontend Structure

```
App.tsx (Roteamento)
  ├─ LoginPage (Autenticação)
  └─ Dashboard (Tela principal)
       ├─ Modal (Componente)
       └─ Chamadas API com Axios
```

---

## 🛠️ Como Adicionar Novas Funcionalidades

### Exemplo: Adicionar Categorias às Operações

#### 1. Backend - Schema Prisma

```typescript
// prisma/schema.prisma
model Categoria {
  id    Int     @id @default(autoincrement())
  nome  String
  operacoes Operacao[]
  createdAt DateTime @default(now())
}

model Operacao {
  // ...campos existentes
  categoria   Categoria? @relation(fields: [categoriaId], references: [id])
  categoriaId Int?
}
```

#### 2. Backend - Migration

```bash
npx prisma migrate dev --name add_categoria
```

#### 3. Backend - Repository

```typescript
// repositories/categoria.repository.ts
export class CategoriaRepository {
  async create(nome: string) {
    return await prisma.categoria.create({
      data: { nome },
    });
  }

  async findAll() {
    return await prisma.categoria.findMany();
  }
}
```

#### 4. Backend - Service

```typescript
// services/categoria.service.ts
export class CategoriaService {
  private categoriaRepository: CategoriaRepository;

  async criarCategoria(nome: string) {
    return await this.categoriaRepository.create(nome);
  }

  async obterCategorias() {
    return await this.categoriaRepository.findAll();
  }
}
```

#### 5. Backend - Controller

```typescript
// controllers/categoria.controller.ts
export class CategoriaController {
  private categoriaService: CategoriaService;

  async criar(req: Request, res: Response) {
    const { nome } = req.body;
    const categoria = await this.categoriaService.criarCategoria(nome);
    res.status(201).json(categoria);
  }

  async obter(req: Request, res: Response) {
    const categorias = await this.categoriaService.obterCategorias();
    res.json(categorias);
  }
}
```

#### 6. Backend - Routes

```typescript
// routes/categoria.routes.ts
router.get("/", categoriaController.obter.bind(categoriaController));
router.post("/", categoriaController.criar.bind(categoriaController));
```

#### 7. Backend - App

```typescript
// app.ts
app.use("/api/categorias", categoriaRoutes);
```

#### 8. Frontend - Adicionar estado

```typescript
// pages/Dashboard.tsx
const [categorias, setCategorias] = useState<Categoria[]>([]);

useEffect(() => {
  carregarCategorias();
}, []);

const carregarCategorias = async () => {
  const response = await axios.get(`${API_URL}/categorias`, { headers });
  setCategorias(response.data);
};
```

#### 9. Frontend - Adicionar select no formulário

```typescript
<select value={operacaoForm.categoriaId || ""} onChange={(e) => setOperacaoForm({...operacaoForm, categoriaId: parseInt(e.target.value)})}>
  <option value="">Sem categoria</option>
  {categorias.map((cat) => (
    <option key={cat.id} value={cat.id}>{cat.nome}</option>
  ))}
</select>
```

---

## 🔒 Adicionando Validação com Zod

```typescript
// schemas/categoria.schemas.ts
import { z } from "zod";

export const CreateCategoriaSchema = z.object({
  nome: z.string().min(3, "Mínimo 3 caracteres"),
});

export type CreateCategoriaInput = z.infer<typeof CreateCategoriaSchema>;
```

Usar no controller:

```typescript
async criar(req: Request, res: Response) {
  try {
    const { nome } = CreateCategoriaSchema.parse(req.body);
    // ... resto do código
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}
```

---

## 📡 Tipos TypeScript Comuns

### Request/Response

```typescript
import { Request, Response } from "express";

async minhaRota(req: Request, res: Response) {
  const { body } = req; // Dados do corpo
  const { id } = req.params; // Parâmetros da URL
  const { page } = req.query; // Query strings
  const userId = (req as any).userId; // Do middleware

  res.status(200).json({ dados: "resposta" });
  res.status(400).json({ error: "Erro" });
}
```

### Tipos de Dados

```typescript
// Interface para Carteira
interface Carteira {
  id: number;
  nome_carteira: string;
  saldo: number | Decimal; // Prisma retorna Decimal
  cor: string;
  operacoes: Operacao[];
}

// Converter Decimal para número
const saldoNumero = Number(carteira.saldo);
```

---

## 🐛 Debugging

### Backend - Ver logs

```bash
# Terminal do backend mostra:
# [INFO] Servidor rodando em http://localhost:3333
# [ERROR] Erro ao conectar ao BD

# Ver em console.log
console.log("Debug:", objeto);
```

### Frontend - Ver requisições

```bash
# 1. Abra DevTools (F12)
# 2. Vá em Network
# 3. Faça uma ação
# 4. Veja a requisição, resposta e erros

# Ou verifique o console (F12 → Console)
```

### Backend - Ver BD

```bash
# Explorar banco interativamente
npx prisma studio

# Abre em http://localhost:5555
```

---

## 🔄 Fluxo de uma Requisição

### Exemplo: Criar Operação

1. **Frontend** → `POST /api/operacoes`

   ```typescript
   const response = await axios.post(
     `${API_URL}/operacoes`,
     {
       title,
       descricao,
       valor,
       tipo,
       carteiraId,
     },
     { headers },
   );
   ```

2. **Route** → Recebe em `operacao.routes.ts`

   ```typescript
   router.post("/", operacaoController.criar.bind(...))
   ```

3. **Controller** → Valida e chama serviço

   ```typescript
   async criar(req: Request, res: Response) {
     const { title, descricao, valor, tipo, carteiraId } = req.body;
     const operacao = await this.operacaoService.criarOperacao(...);
     res.status(201).json(operacao);
   }
   ```

4. **Service** → Lógica de negócio

   ```typescript
   async criarOperacao(...) {
     // Validações
     // Cálculos
     // Chamar repository
   }
   ```

5. **Repository** → Acesso ao BD

   ```typescript
   async create(...) {
     return await prisma.operacao.create({ data: {...} });
   }
   ```

6. **Prisma** → Executa SQL no PostgreSQL

   ```sql
   INSERT INTO operacao (...) VALUES (...)
   ```

7. **Response** ← Volta para Frontend

   ```json
   { id: 1, title: "...", valor: 100.50, ... }
   ```

8. **Frontend** → Atualiza estado

   ```typescript
   setOperacoes([...operacoes, novaOperacao]);
   ```

9. **UI** → Renderiza
   ```jsx
   <table>
     {operacoes.map((op) => (
       <tr key={op.id}>...</tr>
     ))}
   </table>
   ```

---

## 🧪 Testando Endpoints

### Com cURL

```bash
# Registrar
curl -X POST http://localhost:3333/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@test.com","password":"Senha123","name":"João"}'

# Login
curl -X POST http://localhost:3333/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@test.com","password":"Senha123"}'

# Criar carteira (com token)
curl -X POST http://localhost:3333/api/carteiras \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{"nome_carteira":"Meu Cartão","cor":"bg-blue-500","saldo":1000}'
```

### Com Insomnia/Postman

1. Abra Insomnia
2. Nova requisição POST
3. URL: `http://localhost:3333/api/carteiras`
4. Headers: `Authorization: Bearer TOKEN`
5. Body (JSON):
   ```json
   {
     "nome_carteira": "Meu Cartão",
     "cor": "bg-blue-500",
     "saldo": 1000
   }
   ```
6. Enviar (Send)

---

## 📚 Dependências e O Que Cada Uma Faz

### Backend

| Pacote         | Função                            |
| -------------- | --------------------------------- |
| express        | Framework HTTP                    |
| @prisma/client | ORM para BD                       |
| bcryptjs       | Hash de senhas                    |
| jsonwebtoken   | JWT tokens                        |
| zod            | Validação de schemas              |
| dotenv         | Variáveis de ambiente             |
| cors           | Permitir requisições cross-origin |
| typescript     | Tipagem estática                  |
| ts-node-dev    | Executar TS em dev                |

### Frontend

| Pacote           | Função        |
| ---------------- | ------------- |
| react            | UI library    |
| react-router-dom | Roteamento    |
| axios            | HTTP client   |
| tailwindcss      | CSS framework |
| typescript       | Tipagem       |
| vite             | Build tool    |

---

## 🚀 Melhorias Futuras

### Performance

- [ ] Paginação de operações
- [ ] Caching com TanStack Query
- [ ] Compressão de respostas gzip
- [ ] Índices no banco de dados

### Features

- [ ] Gráficos com Chart.js
- [ ] Exportar CSV/PDF
- [ ] Busca avançada
- [ ] Filtros por data
- [ ] Subcategorias
- [ ] Metas de gastos

### Segurança

- [ ] Rate limiting
- [ ] 2FA (Two Factor Auth)
- [ ] Refresh tokens
- [ ] Validação de CORS mais restritiva
- [ ] HTTPS obrigatório

### DevOps

- [ ] Docker para backend
- [ ] CI/CD com GitHub Actions
- [ ] Deploy no Vercel (frontend)
- [ ] Deploy no Heroku/Railway (backend)
- [ ] Monitoramento com Sentry

---

## 🎓 Recursos para Aprender

### TypeScript

- https://www.typescriptlang.org/docs/

### Express

- https://expressjs.com/

### Prisma

- https://www.prisma.io/docs/

### React

- https://react.dev/

### Tailwind CSS

- https://tailwindcss.com/docs

---

## 📞 Dúvidas Comuns

**P: Como adicionar novo campo na tabela?**
A: Edite `schema.prisma`, execute `npx prisma migrate dev --name descricao`

**P: Como deletar todos os dados?**
A: Execute `npx prisma db push --force-reset` (cuidado!)

**P: Por que meu token não funciona?**
A: Verifique se JWT_SECRET está no .env e se o token não expirou

**P: Como fazer requisições do frontend?**
A: Use axios como mostrado em Dashboard.tsx

**P: Posso mudar a porta?**
A: Sim! Backend: mude PORT em .env | Frontend: Vite escolhe automaticamente

---

**Happy Coding! 🚀**

Para mais dúvidas, consulte a documentação oficial dos pacotes.
