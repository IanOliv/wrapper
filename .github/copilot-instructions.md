# Copilot instructions

Instruções completas em [`AGENTS.md`](../AGENTS.md) (fonte canônica). Resumo e correções:

- Stack: React 18, TS strict, Vite 6, MUI v5 + Emotion, Recoil, React Router 6, PWA, Module Federation em runtime (manifest).
- `App.tsx`: `MotionConfig > Notifications, SW, BrowserRouter > HotKeys, CommandPalette, RouteTracker, Shell > Pages`. Não há `Header`/`Sidebar` soltos; o layout é o `<Shell>` (`sections/Shell`) com Rail/BottomBar (`sections/Navigation`).
- Stores Recoil em `src/store/`: `theme`, `rail` (não `sidebar`), `palette`, `recents`, `remotes`, `session`, `notifications`, `hotkeys`, `beerPong`. Padrão `[state, actions]`.
- Não existe rota `/`; o feed fica em `/card` (`/card/:id` detalhe). Ícones de rota são Phosphor (`@phosphor-icons/react`), não `@mui/icons-material`.
- Não existem `components/Card/animations.ts` nem `styles.css`. Animação: framer-motion + `motion` em `src/theme/tokens.ts`.
- Nova rota: `Pages` em `routes/types.ts` + entrada em `routes/index.ts` com `group`, `aliases`, `description`, `icon`.
- Alias `@/`; barrel `index.ts`; `types.ts`; sem deep import `@mui/*/*/*`; tokens em `theme/tokens.ts`.
- Comandos: `npm install`, `npm run dev` (:5173), `npm run build`, `npm run preview` (:4173). Node >= 20.19.
- Commits: Conventional Commits em inglês.
- Agentes por squad: `.github/agents/*.agent.md`.
