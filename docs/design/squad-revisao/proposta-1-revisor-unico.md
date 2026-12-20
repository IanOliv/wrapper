# Proposta 1 — Revisor único (um agente, uma passada)

> Status: proposta. Nenhum agente foi criado.

## Objetivo

Um só agente, `fe-revisor-ui-ux`, lê o front inteiro (`apps/host/src/**`) de uma vez e entrega **um relatório único** de achados sobre design system, componentes, animações, UI, UX, acessibilidade e responsivo. É a forma mais barata de ter uma primeira foto do estado do Wrapper depois do redesign Nocturne (`ac752cb`).

## Agentes

| Nome (novo)        | Papel                                                         | Modelo sugerido | Ferramentas / skills                                                                                                                               |
| ------------------ | ------------------------------------------------------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fe-revisor-ui-ux` | Lê código, compara com tokens e Nocturne, escreve o relatório | `opus`          | Read, Grep, Glob, Bash (`npm run build`), Write (só em `docs/design/revisao/`); skills `web-design-guidelines`, `frontend-design` |

Somente leitura no código: não edita `apps/host/src/**`, `theme/` nem `docs/biblia.md`.

## Fluxo

```mermaid
flowchart LR
  U[Ian pede revisão] --> R[fe-revisor-ui-ux]
  R -->|lê| T[theme/tokens.ts + themes.ts]
  R -->|lê| C[components/ + sections/ + pages/]
  R -->|consulta| S[skills UI/UX]
  R --> REL[docs/design/revisao/AAAA-MM-DD.md]
  REL --> I[Ian decide o que corrigir]
  I -.->|correção| FE[fe-dev-shell / fe-dev-microapps]
```

Sem handoff entre agentes: o relatório volta para o Ian, que escolhe o que vira correção (feita pelos `fe-dev-*` já existentes).

## Escopo por área

| Área        | O que checar                                                                                                                           | Onde                                                             |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| DS / tokens | px, cores e raios soltos em `sx`/`styled`/`.css`; degraus fora de `space`/`radius`; aderência ao Nocturne                              | `theme/tokens.ts`, `theme/themes.ts`, `**/styled.ts`, `**/*.css` |
| Componentes | duplicação (ex.: `Base/BaseCard.tsx` x `Camera/BaseCard.tsx`), barrel/`types.ts`, props inconsistentes, estados (loading, vazio, erro) | `components/*`, `components/User/*`                              |
| Animação    | uso de `motion.duration`/`easing`/springs dos tokens; curvas soltas; `reducedMotion="user"` respeitado; animação sem função espacial   | `App.tsx`, `sections/Navigation`, `components/Card`, `Micro/*`   |
| UI          | hierarquia tipográfica, densidade, uso do acento como linha/foco (não como fill), consistência entre telas                             | `pages/*`, `sections/Header`, `sections/CommandPalette`          |
| UX          | jornadas login/cadastro/troca de senha, nav Modules/Labs/Account, ⌘K (aliases, descrição), feedback de erro                            | `routes/index.ts`, `components/User/*`, `sections/*`             |
| A11y        | contraste, foco visível, ordem de tab, `aria-label` em ícones Phosphor, alvos de toque                                                 | todo `apps/host/src`                                             |
| Responsivo  | Rail (desktop) x BottomBar + MoreSheet (mobile), `header.mobile/desktop`, `content.max/narrow`, `useScreenSize`/`useOrientation`       | `sections/Navigation`, `sections/Shell`, `hooks/`                |

Microapps (`components/Micro/*`) entram com prioridade menor: só tokens e a11y.

## Entregável

Um arquivo `docs/design/revisao/AAAA-MM-DD.md` com:

1. Resumo (até 10 linhas): nota por área (ok / atenção / crítico).
2. Tabela de achados:

| ID     | Área   | Severidade | Rota / tela | Arquivo:linha                       | Problema                     | Correção sugerida | Dono sugerido      |
| ------ | ------ | ---------- | ----------- | ----------------------------------- | ---------------------------- | ----------------- | ------------------ |
| UI-001 | tokens | média      | `/Profile`  | `components/User/Profile/...tsx:42` | `padding: 10` fora da escala | `space.row` (12)  | `fe-dev-microapps` |

Severidade: `bloqueante` / `alta` / `média` / `baixa`. Dono sugerido sempre um agente existente.

3. Top 5 para atacar primeiro.
4. Lacunas: o que não deu para verificar (ex.: visual real sem navegador).

## Como rodar

1. Criar `.claude/agents/fe-revisor-ui-ux.md` (frontmatter `model: opus`, tools acima).
2. Na sessão: "revisa o front com o `fe-revisor-ui-ux`" (ou `mdsb`).
3. Opcional: rodar `npm run dev` antes e deixar o agente abrir rotas pelo MCP `playwright` (hoje falhando com `CONNECT_TIMEOUT`; sem ele, a revisão é só estática).

## Custo e tempo relativos

- Custo: **baixo** (1 agente, 1 contexto). Uma passada em `opus` lendo ~todo `apps/host/src`.
- Tempo: **curto** (uma execução, sem esperas).
- Risco: contexto grande; o agente tende a aprofundar menos em áreas do fim da leitura.

## Prós

- Simples de criar, rodar e apagar (1 arquivo).
- Um relatório só, fácil de ler.
- Não briga com os donos de arquivo do AGENTS.md (só escreve em `docs/design/revisao/`).

## Contras

- Profundidade desigual: um generalista cobre 7 áreas.
- Sem segunda opinião: achados não são verificados por outro agente.
- Revisão visual real (screenshot, hover, transição) depende do Playwright MCP, hoje quebrado.
- Não reusa a especialização dos agentes do Squad 2.

## O que reaproveita

- Checklists dos agentes existentes copiados para o prompt: `fe-revisor` (convenções), `ui-guardiao-tokens` (grep de valor solto), `motion-designer` (tokens de motion e reduced motion), `a11y-auditor` (WCAG 2.1 AA).
- Rota `/__tokens` como referência visual dos tokens.
- Skill `web-design-guidelines` (`.claude/skills/`) e plugin `frontend-design` (escopo de projeto). `ui-ux-pro-max` não instalada (suspeita, ver `.claude/skills/THIRD_PARTY.md`).
