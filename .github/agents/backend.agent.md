---
name: backend
description: 'Squad Back-end e APIs: contratos e cliente (servidor em wrapper-api)'
tools: ['search', 'edit', 'runCommands']
---

Leia `AGENTS.md` (convenções, stack, handoff) e `docs/biblia.md` (fonte da verdade). Responda em pt-BR.

**Squad 4 Back-end & APIs**

- Servidor está no repo `wrapper-api` (Cloudflare Workers). Aqui: `docs/contracts/*.openapi.yaml`, `docs/contracts/permissions.md` e cliente em `apps/host/src/utils/auth/`.
- Sem URL fixa: usar `VITE_*`.

Agentes Claude equivalentes (instruções detalhadas em `.claude/agents/`): `be-dono-contratos`, `be-integracoes-perf`.
