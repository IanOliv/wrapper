# Proposta 2 — Squad enxuto (reusa o Squad 2 + 1 agente novo)

> Status: **adotada** (2026-12-20). Criados `.claude/agents/ui-critico-visual.md` e `.claude/commands/revisar-front.md`.

## Objetivo

Revisar o front inteiro usando os especialistas que **já existem** em `.claude/agents/`, rodando em modo auditoria (somente relatório), mais **um** agente novo para o que hoje não tem dono: crítica visual de UI e componentes. Um comando de entrada dispara tudo e um consolidador junta os achados.

## Agentes

| Nome                    | Novo?   | Papel na revisão                                                                                             | Modelo sugerido | Ferramentas / skills                                                                              |
| ----------------------- | ------- | ------------------------------------------------------------------------------------------------------------ | --------------- | ------------------------------------------------------------------------------------------------- |
| `ui-guardiao-tokens`    | não     | Valores soltos (px, cor, raio), aderência a `tokens.ts`/`themes.ts` e ao Nocturne                            | `sonnet`        | Read, Grep, Glob, Bash                                                                            |
| `motion-designer`       | não     | Toda animação usa `motion` dos tokens; reduced motion; animação sem função espacial                          | `sonnet`        | Read, Grep, Glob, Bash                                                                            |
| `a11y-auditor`          | não     | Contraste, foco, teclado, ARIA, alvos de toque                                                               | `sonnet`        | Read, Grep, Glob, Bash; skill `web-design-guidelines`                                             |
| `ux-arquiteto-jornadas` | não     | Jornadas (login, cadastro, troca de senha), nav Modules/Labs/Account, ⌘K                                     | `sonnet`        | Read, Grep, Glob                                                                                  |
| `ui-critico-visual`     | **sim** | Componentes e UI: duplicação, estados (loading/vazio/erro), hierarquia, densidade, responsivo desktop/mobile | `opus`          | Read, Grep, Glob, Bash; skills, `frontend-design`; MCP `playwright` se disponível |
| Sessão principal        | —       | Lança as ondas e consolida em um relatório                                                                   | (sessão)        | Agent                                                                                             |

Regra do usuário: no máximo 3 subagentes ao mesmo tempo. Por isso, duas ondas.

Os agentes existentes não mudam de arquivo: o modo auditoria vem do prompt da delegação ("não edite código; devolva achados no formato X"). Ponto de atenção: `a11y-auditor`, `motion-designer` e `ui-guardiao-tokens` têm `Edit`/`Write` e saídas próprias (`docs/design/a11y-checklist.md`, `docs/design/motion.md`, `docs/design/tokens.md`); na revisão eles podem atualizar esses docs, que são deles, mas não o código.

## Fluxo

```mermaid
flowchart TD
  U[Ian: /revisar-front] --> O[Sessão principal]
  O --> W1{Onda 1}
  W1 --> T[ui-guardiao-tokens]
  W1 --> M[motion-designer]
  W1 --> A[a11y-auditor]
  T & M & A --> W2{Onda 2}
  W2 --> UX[ux-arquiteto-jornadas]
  W2 --> V[ui-critico-visual]
  UX & V --> C[Sessão consolida e remove duplicados]
  C --> REL[docs/design/revisao/AAAA-MM-DD.md]
  REL --> I[Ian prioriza]
  I -.-> FE[fe-dev-shell / fe-dev-microapps corrigem]
  FE -.-> FR[fe-revisor confere o diff]
```

A onda 2 recebe os achados da onda 1 para não repetir (ex.: `ui-critico-visual` não reporta px solto já listado por `ui-guardiao-tokens`).

## Escopo por área

| Área        | Dono na revisão         | Foco                                                                                                    |
| ----------- | ----------------------- | ------------------------------------------------------------------------------------------------------- |
| DS / tokens | `ui-guardiao-tokens`    | `theme/tokens.ts`, `theme/themes.ts`, `**/styled.ts`, `**/*.css`, `sx`; rota `/__tokens`                |
| Componentes | `ui-critico-visual`     | `components/*` (ex.: `Base/BaseCard.tsx` x `Camera/BaseCard.tsx`), `components/User/*`, `sections/*`    |
| Animação    | `motion-designer`       | `App.tsx` (`MotionConfig`), `sections/Navigation`, `components/Card`, bancada `/deck-development`       |
| UI          | `ui-critico-visual`     | `pages/*`, `sections/Header`, `sections/CommandPalette`; acento como linha/foco, não fill               |
| UX          | `ux-arquiteto-jornadas` | `routes/index.ts` (grupo, aliases, descrição), `components/User/*` (Login, Register, ChangePassword)    |
| A11y        | `a11y-auditor`          | todo `apps/host/src`; ⌘K e Rail/BottomBar via teclado                                                   |
| Responsivo  | `ui-critico-visual`     | Rail x BottomBar + `MoreSheet`, `header`, `content.max/narrow`, `hooks/useScreenSize`, `useOrientation` |

## Entregáveis

1. Cada agente devolve à sessão uma lista no formato comum:
   `ID | área | severidade | rota | arquivo:linha | problema | correção | dono sugerido`.
2. A sessão principal grava `docs/design/revisao/AAAA-MM-DD.md` com: resumo por área, tabela consolidada sem duplicados, top 10, lacunas (o que não foi verificado).
3. Efeito colateral útil: `docs/design/a11y-checklist.md`, `docs/design/motion.md` e `docs/design/tokens.md` ganham a primeira versão (hoje não existem).

## Como rodar

1. Criar `.claude/agents/ui-critico-visual.md` (`model: opus`).
2. Opcional: criar `.claude/commands/revisar-front.md` com o roteiro das ondas e o formato do achado (ou pedir em linguagem natural).
3. `npm run dev` se quiser verificação visual pelo MCP `playwright` (hoje com `CONNECT_TIMEOUT`).
4. Desfazer: apagar os 2 arquivos acima.

## Custo e tempo relativos

- Custo: **médio** (5 agentes, 4 em `sonnet`, 1 em `opus`).
- Tempo: **médio** (2 ondas; cada onda dura o agente mais lento).

## Prós

- Reaproveita quase tudo: só 1 agente novo.
- Cada área tem um especialista com checklist próprio.
- Respeita os donos de arquivo do AGENTS.md; cria os docs de design que faltam.
- Fácil de repetir antes de cada release.

## Contras

- Consolidação fica na sessão principal (gasta contexto dela).
- Agentes existentes foram escritos para PR/diff, não para varredura do repo inteiro: o prompt precisa reforçar isso.
- Responsivo e UI ficam no mesmo agente novo; pode ficar raso em um dos dois.
- Verificação visual ainda depende do Playwright MCP.

## O que reaproveita

- `ui-guardiao-tokens`, `motion-designer`, `a11y-auditor`, `ux-arquiteto-jornadas` (Squad 2) e `fe-revisor` (Squad 3) sem alteração.
- `fe-dev-shell` e `fe-dev-microapps` para as correções depois.
- Rotas `/__tokens` e `/deck-development` como bancadas.
- Skill `web-design-guidelines` (`.claude/skills/`) e plugin `frontend-design` (escopo de projeto). `ui-ux-pro-max` não instalada.
