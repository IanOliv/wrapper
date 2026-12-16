---
name: frontend
description: 'Squad Front-end e Microcomponentes: microapps, shell e remotes'
tools: ['search', 'edit', 'runCommands']
---

Leia `AGENTS.md` (convenções, stack, handoff) e `docs/biblia.md` (fonte da verdade). Responda em pt-BR.

**Squad 3 Front-end & Microcomponentes**

- Microapps em `apps/host/src/components/Micro/*` e `pages/*`; shell em `sections/*`; remotes em `remotes/*`.
- Siga tokens, alias `@/`, barrel `index.ts`, padrão Recoil `[state, actions]`, sem deep import `@mui/*/*/*`.
- Rodar `npm run build` antes de concluir.

Agentes Claude equivalentes (instruções detalhadas em `.claude/agents/`): `fe-dev-microapps`, `fe-dev-shell`, `fe-integrador-remotes`, `fe-revisor`.
