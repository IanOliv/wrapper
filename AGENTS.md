# AGENTS.md

Fonte canônica para agentes de IA (Claude, Copilot, outros). `CLAUDE.md` e `.github/copilot-instructions.md` apontam para cá.

## Produto

Wrapper: shell PWA único que hospeda microapps ("micro = microapp", ver `Doc.md`) e remotes federados. Fonte da verdade do produto: `docs/biblia.md`.

## Stack

- React 18, TypeScript strict, Vite 6, MUI v5 + Emotion, Recoil, React Router 6, framer-motion, Phosphor Icons.
- PWA via `vite-plugin-pwa` (`registerType: 'autoUpdate'`).
- Module Federation em runtime: remotes descobertos por manifest (`@module-federation/runtime`), não declarados no `vite.config.ts`. `react` e `react-dom` são singletons compartilhados; MUI, Emotion e Recoil NÃO são compartilhados (tema e perfil cruzam a fronteira como props).
- Monorepo npm workspaces (`apps/*`); único app: `apps/host`. Manifest de remotes de exemplo em `remotes-manifest/`.

## Comandos (raiz)

```bash
npm install
npm run dev       # Vite em :5173
npm run build     # tsc && vite build (apps/host)
npm run preview   # :4173
```

Node >= 20.19 (exigido por `@module-federation/vite`). Há `npm run shots` e `npm run e2e` (Playwright, em `apps/host`; precisa do dev server em :5173). Não há script de lint nem typecheck isolado. Lint/format rodam no pre-commit via husky + lint-staged (`prettier --write`, `eslint --max-warnings=0` em `apps/*/src`).

## Variáveis de ambiente (`apps/host`)

- `VITE_AUTH_API_URL`: worker de auth (`/login`, `/signup`, `/refresh`).
- `VITE_WRAPPER_API_URL`: worker principal (ex.: `/profile`).
- `VITE_REMOTES_MANIFEST_URL`: URL do manifest de remotes.

Back-end vive em outro repo (`wrapper-api`, Cloudflare Workers). Cliente em `apps/host/src/utils/auth/`.

## Estrutura (`apps/host/src`)

- `pages/*`: telas (lazy via `asyncComponentLoader` de `@/utils/loader`).
- `components/Micro/*`: microapps (ARfiti, BeerPong, DeckArea, DeckBoardSession, DeckDevelopment, SmartToir, Stage).
- `sections/*`: Shell, Navigation (Rail/BottomBar/MoreSheet), Header, CommandPalette, HotKeys, Notifications, SW.
- `routes/`: `index.ts` (tabela de rotas), `types.ts` (`Pages`, `NavGroup`).
- `remotes/`: manifest, registry, `toRoute.ts`, tipos (`HostRemoteProps`).
- `store/*`: Recoil (`theme`, `rail`, `palette`, `recents`, `remotes`, `session`, `notifications`, `hotkeys`, `beerPong`).
- `theme/`: `tokens.ts`, `themes.ts`.

Árvore do App: `MotionConfig > CssBaseline, Notifications, SW, BrowserRouter > HotKeys, CommandPalette, RouteTracker, Shell > Pages`.

## Convenções

- Imports com alias `@/` (= `apps/host/src`). Ordem de imports imposta pelo prettier (`.prettierrc.json`).
- Cada pasta tem barrel `index.ts`; tipos em `types.ts` ao lado.
- Estado global Recoil com hook `[state, actions]` (`useTheme`, `useRail`, ...). Persistência via atom effect em localStorage.
- Proibido deep import MUI `@mui/*/*/*` (ESLint `no-restricted-imports`).
- Rotas em `routes/index.ts` com `group` (`NavGroup`: modules/labs/account/hidden), `aliases` (⌘K), `description`, `icon` Phosphor. Não existe rota `/`; o feed está em `/card`.
- Valores visuais só de `theme/tokens.ts` (espaço base 8, raios, motion, rail, header). Sem px arbitrário em `sx`.
- Animação: framer-motion + tokens `motion`; `MotionConfig reducedMotion="user"` já ativo.
- Remotes: gate de nav por `nav.requiredPermission` (`resource:action`) contra a sessão; props do contrato: `HostRemoteProps` em `remotes/types.ts`.
- Commits: Conventional Commits em inglês (`feat(nav): ...`), PRs numerados. Sem coautoria.
- Docs para o usuário em pt-BR; código e comentários no idioma do arquivo.

## Squads

| #   | Squad                        | Dona de                                           | Agentes Claude (`.claude/agents/`)                                                 | Agente Copilot                    |
| --- | ---------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------- | --------------------------------- |
| 1   | Produto                      | `docs/biblia.md`, `docs/produto/`                 | `produto-curador-biblia`, `produto-analista-requisitos`, `produto-guardiao-escopo` | `.github/agents/produto.agent.md` |
| 2   | UX/UI & Motion               | `docs/design/`, `theme/`                          | `ux-arquiteto-jornadas`, `ui-guardiao-tokens`, `motion-designer`, `a11y-auditor`, `ui-critico-visual` | `ux.agent.md`                     |
| 3   | Front-end & Microcomponentes | `apps/host/src/**`                                | `fe-dev-microapps`, `fe-dev-shell`, `fe-integrador-remotes`, `fe-revisor`          | `frontend.agent.md`               |
| 4   | Back-end & APIs              | `docs/contracts/`                                 | `be-dono-contratos`, `be-integracoes-perf`                                         | `backend.agent.md`                |
| 5   | CI/CD, Segurança & Auditoria | `.github/workflows/`, `docs/adr/`, `CHANGELOG.md` | `ops-pipeline`, `sec-auditor`, `qa-e2e`, `auditor-trilha`                          | `cicd-seguranca.agent.md`         |

Design system de referência: artifact Claude "Nocturne" https://claude.ai/artifact/46f14499-145a-4886-82e6-66cf90c97220 (design system + handoff do shell).

### Handoff

Regra: cada squad só consome artefatos da anterior no fluxo e só escreve nos seus caminhos. Mudança na bíblia reabre UX, FE e BE.

```mermaid
flowchart LR
  U[Issue / pedido] --> P[1 Produto<br/>docs/biblia.md]
  P -->|história + critérios| UX[2 UX/UI & Motion]
  P -->|necessidade de dados| BE[4 Back-end & APIs]
  UX -->|specs tokens/motion/a11y| FE[3 Front-end & Micro]
  BE -->|OpenAPI + permissões| FE
  FE -->|PR| SEC[5 CI/CD, Seg & Auditoria]
  BE -->|PR contratos| SEC
  SEC -->|falha| FE
  SEC -->|falha| BE
  SEC -->|merge + deploy + ADR/CHANGELOG| P
  P -.->|bíblia mudou| UX & FE & BE
```

## Lacunas conhecidas

- Sem CI (`.github/workflows/` não existe); testes: só 1 e2e de fumaça (`apps/host/e2e`), sem unit.
- Sem scripts `lint`, `typecheck`, `test` no `package.json`; só pre-commit.
- `remotes-manifest/vercel.json` serve CORS `*`; `entry` dos remotes sem allowlist; token de sessão em localStorage.
- SmartToir fixo em `http://localhost:3000/sensors` (`components/Micro/SmartToir/Item.tsx`).
- Sem contratos OpenAPI no repo; `docs/` quase vazio (só esqueleto da bíblia).
- `package.json` ainda com autor/keywords do starter kit; `README.md` e `CHANGELOG.md` possivelmente herdados do starter (INCERTO).
