# Backend — NutriReceita

O backend implementa a API REST do NutriReceita. Ele autentica usuários, mantém receitas e ingredientes no PostgreSQL e fornece buscas de alimentos com informações nutricionais da base local baseada na TACO e do Open Food Facts.

## Tecnologias e estrutura

- Node.js, Express e TypeScript.
- PostgreSQL por meio do pacote `pg`.
- JWT para autenticação e bcrypt para hash de senhas.
- `tsx` para execução em desenvolvimento.

```text
backend/
├── src/
│   ├── app.ts             # Express, CORS e tratamento de erros
│   ├── authMiddleware.ts  # Validação do token Bearer
│   ├── authService.ts     # Cadastro, login e emissão de JWT
│   ├── config.ts          # Configurações de ambiente
│   ├── db.ts              # Pool e inicialização do PostgreSQL
│   ├── nutrition.ts       # Busca local e Open Food Facts
│   ├── recipeService.ts   # Persistência de receitas e ingredientes
│   ├── routes.ts          # Endpoints /api
│   ├── tacoData.ts        # Dados nutricionais locais
│   ├── types.ts           # Tipos compartilhados da API
│   ├── server.ts          # Inicialização do banco e servidor local
│   └── vercel.ts          # Entrada para implantação na Vercel
└── .env.example
```

## Configuração

Crie `backend/.env` com base em `.env.example`:

```env
PORT=3333
DATABASE_URL=postgresql://USUARIO:SENHA@localhost:5432/NOME_DO_BANCO
DATABASE_SSL=false
DATABASE_POOL_MAX=5
DATABASE_CONNECTION_TIMEOUT=15000
FRONTEND_URL=http://localhost:5173
JWT_SECRET=DEFINA_UMA_CHAVE_SEGURA
```

`DATABASE_SSL` deve ser `false` para conexões locais sem SSL; se não for definido como `false`, o pool configura SSL. `FRONTEND_URL` define a origem permitida pelo CORS. O segredo JWT de desenvolvimento possui um valor padrão no código, mas deve ser substituído por um segredo forte nos ambientes implantados.

O banco precisa estar criado antes de iniciar o servidor. Na inicialização, o backend cria ou atualiza as tabelas `users`, `recipes`, `recipe_ingredients` e `taco_foods`, além de inserir ou atualizar os dados locais da TACO.

## Executar

Na raiz do repositório:

```bash
npm install --prefix backend
npm run dev --prefix backend
```

O servidor local escuta em `http://localhost:3333`. Para compilar e executar a versão compilada:

```bash
npm run build --prefix backend
npm run start --prefix backend
```

## API

Todas as rotas usam o prefixo `/api`. Endpoints protegidos exigem `Authorization: Bearer <token>`.

| Método | Endpoint | Acesso | Descrição |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Público | Verifica conectividade com o banco |
| `POST` | `/api/auth/register` | Público | Cria usuário e retorna token e dados do usuário |
| `POST` | `/api/auth/login` | Público | Autentica usuário e retorna token e dados do usuário |
| `GET` | `/api/nutrition/search?q=arroz&brand=` | Público | Busca alimentos; exige ao menos 2 caracteres |
| `GET` | `/api/recipes` | Autenticado | Lista as receitas do usuário |
| `GET` | `/api/recipes/:id` | Autenticado | Retorna uma receita do usuário |
| `POST` | `/api/recipes` | Autenticado | Cria uma receita com ingredientes |
| `PUT` | `/api/recipes/:id` | Autenticado | Atualiza uma receita e seus ingredientes |
| `DELETE` | `/api/recipes/:id` | Autenticado | Exclui uma receita |

O cadastro recebe `name`, `email` e `password` (mínimo de 6 caracteres); login recebe `email` e `password`. As operações de criação e atualização de receita recebem nome, número de porções, ingredientes e, opcionalmente, descrição. Receitas e ingredientes ficam associados ao usuário autenticado.

## Busca e cálculos nutricionais

A busca consulta `taco_foods` e o Open Food Facts. Quando não há filtro de marca, os resultados locais da TACO são apresentados primeiro. Os resultados externos são ordenados por relevância e ambos são armazenados em cache em memória por cinco minutos.

Os valores de nutrientes retornados pelas fontes são tratados como valores por 100 g (ou 100 ml, conforme o alimento). O frontend converte as quantidades informadas para estimar os totais. As conversões de unidade usadas pela interface são aproximações: `1 unidade = 10 g` e `1 colher = 13,5 g`.
