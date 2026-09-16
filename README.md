# NutriReceita

Aplicacao web para criar receitas e descobrir seus valores nutricionais. O usuario pesquisa ingredientes, informa quantidades e porcoes e acompanha o total de calorias, proteinas, gorduras totais e gorduras saturadas da receita e de cada porcao.

## Funcionalidades

- Cadastro de usuario com nome, e-mail e senha.
- Login com autenticacao por token JWT.
- Dashboard protegida e isolada por usuario.
- Criacao, edicao e exclusao de receitas.
- Inclusao de varios ingredientes na mesma receita.
- Busca de ingredientes por nome e filtro opcional por marca.
- Resultados da base brasileira TACO exibidos antes dos resultados externos.
- Busca complementar na API aberta do Open Food Facts.
- Calculo nutricional em tempo real.
- Edicao da quantidade e da unidade de cada ingrediente pelo botao de editar.
- Exclusao individual de ingredientes antes de salvar a receita.
- Conversao estimada para gramas, mililitros, unidades e colheres.
- Visualizacao dos valores totais e por porcao.
- Cancelamento de buscas anteriores para evitar resultados desatualizados.

## Tecnologias

- **Frontend:** React, TypeScript, Vite e Tailwind CSS
- **Backend:** Node.js, Express e TypeScript
- **Banco:** PostgreSQL
- **Autenticacao:** JWT e bcrypt
- **Fontes nutricionais:** base local baseada na TACO e [Open Food Facts](https://world.openfoodfacts.org/)

## Estrutura do projeto

```text
.
├── backend
│   └── src
│       ├── authMiddleware.ts
│       ├── authService.ts
│       ├── config.ts
│       ├── db.ts
│       ├── nutrition.ts
│       ├── recipeService.ts
│       ├── routes.ts
│       ├── tacoData.ts
│       └── server.ts
├── frontend
│   └── src
│       ├── components
│       ├── constants
│       ├── pages
│       ├── utils
│       ├── api.ts
│       └── App.tsx
└── README.md
```

## Pre-requisitos

- Node.js 18 ou superior.
- PostgreSQL em execucao.
- Um banco de dados PostgreSQL disponivel para a aplicacao.

## Configuracao do banco

Crie um banco PostgreSQL para o projeto:

```sql
CREATE DATABASE "NOME_DO_BANCO";
```

Na primeira inicializacao do backend, as tabelas sao criadas ou atualizadas automaticamente:

- `users`
- `recipes`
- `recipe_ingredients`
- `taco_foods`

## Configuracao do ambiente

Crie o arquivo `backend/.env` a partir de `backend/.env.example`. Mantenha esse arquivo fora do controle de versao e nunca publique credenciais reais:

```env
PORT=3333
DATABASE_URL=postgresql://USUARIO:SENHA@localhost:5432/NOME_DO_BANCO
FRONTEND_URL=http://localhost:5173
JWT_SECRET=DEFINA_UMA_CHAVE_SEGURA
```

## Instalacao

```bash
npm run install:all
```

## Desenvolvimento

Para iniciar backend e frontend simultaneamente:

```bash
npm run dev
```

Ou execute cada parte separadamente:

```bash
npm run dev --prefix backend
npm run dev --prefix frontend
```

O frontend ficara disponivel em `http://localhost:5173` e a API em `http://localhost:3333`.

## Rotas do frontend

| Rota | Descricao |
| --- | --- |
| `/` | Pagina inicial publica |
| `/login` | Login do usuario |
| `/register` | Cadastro de usuario |
| `/dashboard` | Gerenciamento de receitas apos o login |

## Principais endpoints da API

| Metodo | Endpoint | Autenticacao | Descricao |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Nao | Verifica se a API esta disponivel |
| `POST` | `/api/auth/register` | Nao | Cria uma conta |
| `POST` | `/api/auth/login` | Nao | Autentica e retorna um JWT |
| `GET` | `/api/nutrition/search?q=cebola&brand=` | Nao | Busca ingredientes nas fontes nutricionais |
| `GET` | `/api/recipes` | Sim | Lista as receitas do usuario autenticado |
| `POST` | `/api/recipes` | Sim | Cria uma receita |
| `PUT` | `/api/recipes/:id` | Sim | Atualiza uma receita |
| `DELETE` | `/api/recipes/:id` | Sim | Exclui uma receita |

As requisicoes protegidas devem enviar um token gerado durante o login:

```http
Authorization: Bearer TOKEN_JWT
```

## Dados nutricionais e conversoes

A tabela `taco_foods` e alimentada com os alimentos da base brasileira complementar usada no projeto. Os nomes sao normalizados sem acentos, virgulas e caracteres especiais para melhorar a busca por alimentos in natura, como cebola, alho, ovos e frutas.

Os resultados locais da TACO aparecem antes dos resultados do Open Food Facts. Os valores sao tratados como referencia por 100 g. Quando a fonte nao informa gordura saturada, o sistema utiliza zero para esse campo.

As unidades disponiveis na interface sao:

- `g`: gramas.
- `ml`: mililitros.
- `un`: unidade, com conversao estimada de 10 g.
- `colher`: colher, com conversao estimada de 13,5 g.

Para maior precisao, informe os ingredientes em gramas.

## Build de producao

Frontend:

```bash
npm run build --prefix frontend
```

Backend:

```bash
npm run build --prefix backend
npm run start --prefix backend
```
