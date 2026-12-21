# Squad de revisão do front — propostas

Três formas de revisar o front do Wrapper inteiro (design system, componentes, animações, UI, UX, a11y e responsivo). Nenhum agente foi criado ainda.

- [Proposta 1 — Revisor único](proposta-1-revisor-unico.md)
- [Proposta 2 — Squad enxuto](proposta-2-squad-enxuto.md)
- [Proposta 3 — Squad completo com fases](proposta-3-squad-completo.md)

## Comparação

| Critério                  | 1 — Revisor único     | 2 — Squad enxuto                    | 3 — Squad completo                           |
| ------------------------- | --------------------- | ----------------------------------- | -------------------------------------------- |
| Agentes novos             | 1                     | 1                                   | 6                                            |
| Agentes existentes usados | 0 (só checklists)     | 5                                   | 7                                            |
| Modelos                   | 1 `opus`              | 4 `sonnet` + 1 `opus`               | 1 `haiku` + 10 `sonnet` + 2 `opus`           |
| Custo relativo            | baixo                 | médio                               | alto                                         |
| Tempo relativo            | curto                 | médio (2 ondas)                     | longo (6 fases)                              |
| Profundidade por área     | rasa a média          | boa                                 | alta                                         |
| Verificação visual real   | opcional (Playwright) | opcional (Playwright)               | fase própria (screenshots 1440/390)          |
| Conferência dos achados   | não                   | parcial (sessão consolida)          | sim (`revisao-consolidador`)                 |
| Vira histórias / correção | manual                | manual                              | fases 4 e 5                                  |
| Facilidade de desinstalar | 1 arquivo             | 1–2 arquivos                        | 6 arquivos                                   |
| Melhor para               | primeira foto rápida  | revisão recorrente antes de release | auditoria de fechamento do redesign Nocturne |

## Formato comum de achado

As três propostas usam a mesma linha, para dar para comparar relatórios entre execuções:

`ID | área | severidade | rota | arquivo:linha | problema | correção sugerida | dono sugerido`

- Área: `tokens`, `componentes`, `motion`, `ui`, `ux`, `a11y`, `responsivo`.
- Severidade: `bloqueante`, `alta`, `média`, `baixa`.
- Dono sugerido: sempre um agente que já existe em `.claude/agents/`.

Relatórios ficam em `docs/design/revisao/`.

## Recomendação

**Proposta 2 (squad enxuto)** agora.

- Usa o Squad 2 que já existe e cria só o `ui-critico-visual`.
- Cobre todas as áreas com um especialista cada, a custo médio.
- Funciona mesmo com o MCP `playwright` quebrado (revisão estática) e melhora quando ele voltar.
- Respeita o limite de 3 subagentes em paralelo (2 ondas).

Evoluir para a **Proposta 3** quando o Playwright estiver funcionando (MCP ou `qa-e2e` com `npx playwright`) e se a revisão virar rotina de release. Os agentes da Proposta 2 são um subconjunto da 3, então nada se perde.

## Pendências antes de criar

- Escolha da proposta pelo Ian.
- MCP `playwright` falha com `CONNECT_TIMEOUT`; Playwright não está no `package.json`.
- `frontend-design` (plugin, escopo de projeto) e `web-design-guidelines` (`.claude/skills/`) instalados; `ui-ux-pro-max` recusada na revisão de segurança.
- `docs/design/tokens.md`, `motion.md`, `a11y-checklist.md` e `jornadas.md` ainda não existem; a primeira revisão pode criá-los pelos donos.
