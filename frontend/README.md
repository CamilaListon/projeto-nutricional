# Frontend — NutriReceita

O frontend é a interface web do NutriReceita. Ele permite criar uma conta, entrar no sistema, montar receitas, buscar ingredientes e visualizar estimativas nutricionais calculadas a partir das quantidades informadas.

## Tecnologias e estrutura

- React 18 e TypeScript.
- Vite para desenvolvimento e build.
- Tailwind CSS para estilos.
- React Router para navegação.
- Lucide React para ícones.

```text
frontend/
├── src/
│   ├── components/       # Modal de receita, métricas e estados reutilizáveis
│   ├── constants/        # Valores iniciais de receita e ingrediente
│   ├── pages/            # Página inicial, login, cadastro e painel
│   ├── utils/nutrition.ts # Conversão de unidades e cálculos nutricionais
│   ├── api.ts            # Tipos e comunicação HTTP com o backend
│   ├── App.tsx           # Rotas e proteção do painel
│   ├── main.tsx          # Entrada da aplicação
│   └── styles.css        # Estilos globais
└── vite.config.ts
```

## Páginas e fluxos

| Rota | Página | Função |
| --- | --- | --- |
| `/` | Inicial | Apresenta o produto e direciona para login ou cadastro |
| `/login` | Login | Autentica e encaminha ao painel |
| `/register` | Cadastro | Cria uma conta e encaminha para login |
| `/dashboard` | Painel | Lista receitas e exibe detalhes, ingredientes e resumo nutricional |

O painel requer um token salvo no navegador; sem ele, o usuário é direcionado ao login. O token é enviado à API como Bearer token. Ao sair, ele é removido do `localStorage`.

No painel, o usuário pode criar, editar e excluir receitas. O formulário permite pesquisar alimentos por nome, opcionalmente filtrar por marca, adicionar vários ingredientes e ajustar quantidades e unidades. Os cálculos são atualizados na interface e exibidos para a receita completa e por porção. Buscas anteriores são canceladas quando uma nova busca é iniciada.

## Configuração da API

Por padrão, as requisições usam o caminho relativo `/api`, adequado quando frontend e API compartilham a origem ou quando há um proxy configurado. O servidor Vite deste projeto não configura um proxy de API; para desenvolvimento local, crie `frontend/.env.local` com:

```env
VITE_API_URL=http://localhost:3333/api
```

Para outros ambientes, defina `VITE_API_URL` no ambiente de build com o endereço público da API, incluindo o prefixo `/api`. O backend precisa permitir a origem do frontend por meio de `FRONTEND_URL`.

## Executar

Na raiz do repositório:

```bash
npm install --prefix frontend
npm run dev --prefix frontend
```

O Vite disponibiliza a aplicação em `http://localhost:5173`. Para gerar os arquivos de produção:

```bash
npm run build --prefix frontend
```

O build valida os tipos TypeScript e gera os arquivos estáticos em `frontend/dist`.
