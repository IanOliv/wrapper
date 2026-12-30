# Wrapper

Shell PWA único que hospeda microapps ("micro" = microapp, ver [`Doc.md`](./Doc.md)) e remotes federados via Module Federation. A navegação, o tema, as notificações e a sessão pertencem ao shell; os módulos só ocupam a área de conteúdo.

- Fonte da verdade do produto: [`docs/biblia.md`](./docs/biblia.md)
- Guia para agentes de IA e convenções do repo: [`AGENTS.md`](./AGENTS.md)

## Stack

- React 18, TypeScript (strict), Vite 6
- MUI v5 + Emotion, Recoil, React Router 6, framer-motion, Phosphor Icons
- PWA com `vite-plugin-pwa` (`registerType: 'autoUpdate'`)
- Module Federation em runtime (`@module-federation/runtime`): os remotes são descobertos por manifest, não declarados no `vite.config.ts`
- Monorepo npm workspaces (`apps/*`); único app: `apps/host`

## Requisitos

- Node >= 20.19 (exigido por `@module-federation/vite`)
- Se o `npm install` falhar por IPv6: `NODE_OPTIONS=--dns-result-order=ipv4first npm install`

## Comandos

Na raiz:

```bash
npm install
npm run dev       # Vite em http://localhost:5173
npm run build     # tsc && vite build (apps/host)
npm run preview   # serve o build em http://localhost:4173
```

Não há scripts de lint, typecheck nem testes. Prettier e ESLint rodam no pre-commit (husky + lint-staged).

## Variáveis de ambiente

Crie `apps/host/.env.local`:

```bash
VITE_AUTH_API_URL=https://dev-auth.0xhackerspace.workers.dev
VITE_WRAPPER_API_URL=https://dev-api.0xhackerspace.workers.dev
# opcional; padrão: /remotes.manifest.json (cópia estática local)
VITE_REMOTES_MANIFEST_URL=https://dev-api.0xhackerspace.workers.dev/remotes/manifest
```

- `VITE_AUTH_API_URL`: worker de auth (`/login`, `/signup`, `/refresh`).
- `VITE_WRAPPER_API_URL`: worker principal (ex.: `/profile`).
- `VITE_REMOTES_MANIFEST_URL`: URL do manifest de remotes. No deploy, `<VITE_WRAPPER_API_URL>/remotes/manifest`: a wrapper-api devolve só os remotes que o usuário pode ver. O host manda `Authorization: Bearer <token>` quando há sessão (só se a URL começar com `VITE_WRAPPER_API_URL`), recarrega a lista no login, no logout e na troca de usuário e, em 401, volta para a lista pública. Sem a variável, usa o estático `apps/host/public/remotes.manifest.json`.

## Back-end

Vive em outro repo, `0xHackerSpace/wrapper-api` (Cloudflare Workers). O cliente está em `apps/host/src/utils/auth/`.

## Microapps e rotas

| Rota                    | Microapp / página                          |
| ----------------------- | ------------------------------------------ |
| `/card`                 | Cards (feed)                               |
| `/SmartToir`            | Sensors (leituras do SmartToir)            |
| `/ARfiti`               | ARfiti (câmera + mapa, experimental)       |
| `/Deck`                 | DeckBoard (playground de física)           |
| `/deck-board-session`   | DeckBoard session (tabuleiro card battler) |
| `/deck-development`     | Deck development (bancada de motion)       |
| `/Stage`                | Stage (teste de layout em colunas)         |
| `/Profile`              | Perfil da conta                            |
| `/Login`, `/Register`   | Login e cadastro                           |
| `/modules/:remoteId`    | Remotes federados                          |

O microapp BeerPong existe em `apps/host/src/components/Micro/BeerPong`, mas não tem rota. O SmartToir lê um endpoint fixo em `http://localhost:3000/sensors`.

## Remotes federados

O manifest de exemplo está em `remotes-manifest/remotes.manifest.json` (cópia servida em `apps/host/public/remotes.manifest.json`). Hoje declara quatro remotes:

- `chat`: repo `0xHackerSpace/ingredient-chat`, entry `https://ingredient-chat.0xhackerspace.workers.dev/remoteEntry.js`, visível só com a permissão `ai:chat`.
- `feature-flag`: repo `0xHackerSpace/ingredient-feature-flag`, entry `https://ingredient-feature-flag.0xhackerspace.workers.dev/remoteEntry.js`, sem permissão exigida.
- `arfiti`: repo `0xHackerSpace/ingredient-arfiti`, entry `https://ingredient-arfiti.0xhackerspace.workers.dev/remoteEntry.js`, sem permissão exigida.
- `generative-ui`: repo `0xHackerSpace/ingredient-generative-ui`, entry `https://ingredient-generative-ui.0xhackerspace.workers.dev/remoteEntry.js`, visível só com a permissão `ai:generate`.

`react` e `react-dom` são singletons compartilhados; MUI, Emotion e Recoil não. Tema e perfil cruzam a fronteira como props (`HostRemoteProps`, em `apps/host/src/remotes/types.ts`).

## Estrutura

`apps/host/src`: `pages/`, `components/Micro/`, `sections/` (Shell, Navigation, Header, CommandPalette, HotKeys, Notifications, SW), `routes/`, `remotes/`, `store/` (Recoil), `theme/`, `utils/`. Convenções completas em [`AGENTS.md`](./AGENTS.md).

## Licença

[MIT](./LICENSE)
