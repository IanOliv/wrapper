# Proposta 3 — Squad completo com fases e handoffs

> Status: proposta. Nenhum agente foi criado.

## Objetivo

Uma revisão profunda e repetível do front, em fases com portões: inventário, auditoria por especialistas, verificação visual em navegador, consolidação priorizada e plano de correção que vira histórias. Serve para fechar o redesign Nocturne e virar rotina antes de releases.

## Agentes

| Nome                          | Novo?   | Fase  | Papel                                                                                       | Modelo sugerido | Ferramentas / skills                                      |
| ----------------------------- | ------- | ----- | ------------------------------------------------------------------------------------------- | --------------- | --------------------------------------------------------- |
| `revisao-orquestrador`        | **sim** | todas | Roda as fases, passa contexto entre elas, respeita o limite de 3 em paralelo                | `sonnet`        | Agent, Read, Write (só `docs/design/revisao/`)            |
| `revisao-inventario`          | **sim** | 0     | Mapa de rotas, componentes, sections, uso de tokens e de framer-motion (fatos, sem opinião) | `haiku`         | Read, Grep, Glob                                          |
| `ui-guardiao-tokens`          | não     | 1     | DS / tokens                                                                                 | `sonnet`        | Read, Grep, Glob, Bash                                    |
| `motion-designer`             | não     | 1     | Animações                                                                                   | `sonnet`        | Read, Grep, Glob, Bash                                    |
| `a11y-auditor`                | não     | 1     | Acessibilidade                                                                              | `sonnet`        | Read, Grep, Glob, Bash; skill `web-design-guidelines`     |
| `ux-arquiteto-jornadas`       | não     | 1     | Jornadas, IA de navegação, ⌘K                                                               | `sonnet`        | Read, Grep, Glob                                          |
| `ui-revisor-componentes`      | **sim** | 1     | Componentes: API de props, duplicação, estados, composição, barrel/`types.ts`               | `sonnet`        | Read, Grep, Glob; skill `frontend-design`                 |
| `ui-revisor-responsivo`       | **sim** | 1–2   | Desktop x mobile: Rail/BottomBar/MoreSheet, header, `content`, orientação                   | `sonnet`        | Read, Grep, Glob, Bash; MCP `playwright`                  |
| `qa-e2e`                      | não     | 2     | Screenshots por rota em 2 viewports (desktop 1440, mobile 390), com e sem reduced motion    | `sonnet`        | Read, Bash; Playwright (MCP ou `npx playwright`)          |
| `ui-critico-visual`           | **sim** | 2     | Lê os screenshots e julga UI: hierarquia, densidade, acento, consistência com o Nocturne    | `opus`          | Read (imagens); skills, `frontend-design` |
| `revisao-consolidador`        | **sim** | 3     | Remove duplicados, confere cada achado no código, prioriza (impacto x esforço)              | `opus`          | Read, Grep, Write (só `docs/design/revisao/`)             |
| `produto-analista-requisitos` | não     | 4     | Transforma os achados aprovados em histórias em `docs/produto/historias/`                   | `sonnet`        | Read, Write                                               |
| `fe-revisor`                  | não     | 5     | Confere os PRs de correção                                                                  | `sonnet`        | Read, Grep, Glob, Bash                                    |

Seis agentes novos, sete existentes.

## Fluxo

```mermaid
flowchart TD
  U[Ian: revisão completa] --> O[revisao-orquestrador]
  O --> F0[Fase 0: revisao-inventario]
  F0 -->|mapa de rotas e componentes| F1

  subgraph F1[Fase 1: auditoria estática, ondas de até 3]
    T[ui-guardiao-tokens]
    M[motion-designer]
    A[a11y-auditor]
    UX[ux-arquiteto-jornadas]
    CP[ui-revisor-componentes]
    R[ui-revisor-responsivo]
  end

  F1 --> G1{Playwright disponível?}
  G1 -->|sim| F2
  G1 -->|não| F3

  subgraph F2[Fase 2: verificação visual]
    Q[qa-e2e: screenshots 1440 e 390, reduced motion on/off]
    V[ui-critico-visual]
    Q --> V
  end

  F2 --> F3[Fase 3: revisao-consolidador]
  F3 --> REL[docs/design/revisao/AAAA-MM-DD.md]
  REL --> I{Ian aprova itens}
  I --> F4[Fase 4: produto-analista-requisitos cria histórias]
  F4 --> FE[fe-dev-shell / fe-dev-microapps corrigem]
  FE --> F5[Fase 5: fe-revisor + a11y-auditor reconferem]
  F5 -.->|achado reaberto| FE
```

Portões:

- Fase 1 só começa com o inventário pronto (todos usam a mesma lista de rotas e componentes).
- Fase 2 é pulada se o Playwright não subir; o relatório marca a lacuna.
- Fase 4 só com aprovação do Ian. Se um achado conflitar com `docs/biblia.md`, para e pergunta (regra do `CLAUDE.md`); a bíblia só é alterada pelo `produto-curador-biblia`.

## Escopo por área

| Área        | Fase 1 (código)                                                      | Fase 2 (navegador)                                     |
| ----------- | -------------------------------------------------------------------- | ------------------------------------------------------ |
| DS / tokens | `ui-guardiao-tokens`: `theme/*`, `styled.ts`, `*.css`, `sx`          | `ui-critico-visual` compara `/__tokens` com o Nocturne |
| Componentes | `ui-revisor-componentes`: `components/*`, `sections/*`               | estados vazios, loading e erro capturados              |
| Animação    | `motion-designer`: tokens `motion`, `MotionConfig`, springs          | `qa-e2e` grava trace com reduced motion on/off         |
| UI          | (indireto via inventário)                                            | `ui-critico-visual` sobre screenshots                  |
| UX          | `ux-arquiteto-jornadas`: `routes/index.ts`, login/cadastro/senha, ⌘K | fluxos navegados de ponta a ponta                      |
| A11y        | `a11y-auditor`: ARIA, foco, contraste por tema                       | navegação só por teclado no Rail, BottomBar e ⌘K       |
| Responsivo  | `ui-revisor-responsivo`: `sections/Navigation`, `hooks/`             | screenshots 1440 x 390, retrato e paisagem             |

## Entregáveis

- `docs/design/revisao/AAAA-MM-DD/inventario.md` (fase 0).
- `docs/design/revisao/AAAA-MM-DD/achados-<area>.md` (fase 1 e 2, um por agente).
- `docs/design/revisao/AAAA-MM-DD/screenshots/` (fase 2).
- `docs/design/revisao/AAAA-MM-DD/relatorio.md` (fase 3), com:
  - resumo executivo e nota por área;
  - tabela `ID | área | severidade | impacto | esforço | rota | arquivo:linha | evidência (screenshot) | correção | dono`;
  - matriz impacto x esforço e top 10;
  - achados descartados na conferência e por quê;
  - lacunas.
- Histórias em `docs/produto/historias/` (fase 4, só itens aprovados).

## Como rodar

1. Criar os 6 agentes novos em `.claude/agents/` com prefixo `revisao-`/`ui-revisor-`/`ui-critico-` (apagar = remover esses arquivos).
2. Consertar o MCP `playwright` (hoje `CONNECT_TIMEOUT`) ou instalar Playwright como devDependency (é a tarefa já prevista para o `qa-e2e`).
3. `npm run dev` (:5173) ou `npm run build && npm run preview` (:4173).
4. Pedir: "roda a revisão completa do front" para o `revisao-orquestrador`.
5. Aprovar itens do relatório; seguir para fase 4.

## Custo e tempo relativos

- Custo: **alto** (13 agentes, 2 em `opus`, screenshots como imagem no contexto).
- Tempo: **longo** (6 fases; a fase 1 tem 2 ondas por causa do limite de 3 em paralelo).

## Prós

- Cobertura mais profunda e com evidência visual real.
- Achados conferidos por um segundo agente antes de chegar ao Ian (menos falso positivo).
- Fecha o ciclo até histórias e reconferência; repetível por release.
- Segue o handoff do AGENTS.md (UX → FE → Seg/QA).

## Contras

- Maior custo e mais arquivos para manter (6 agentes novos).
- Depende de Playwright funcionando para valer o investimento.
- Orquestrador com a ferramenta `Agent` gasta um nível de aninhamento (o `despachante` global já faz isso); alternativa mais barata: a sessão principal faz o papel dele.
- Exagero para um shell com ~15 rotas se for rodado sempre.

## O que reaproveita

- Squad 2 inteiro (`ui-guardiao-tokens`, `motion-designer`, `a11y-auditor`, `ux-arquiteto-jornadas`).
- `qa-e2e` (Squad 5) para screenshots; `produto-analista-requisitos` (Squad 1) para histórias; `fe-revisor`, `fe-dev-shell`, `fe-dev-microapps` (Squad 3).
- Bancadas `/__tokens` e `/deck-development`.
- Skill `web-design-guidelines` (`.claude/skills/`) e plugin `frontend-design` (escopo de projeto). `ui-ux-pro-max` não instalada.
