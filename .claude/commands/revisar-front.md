---
description: Revisão completa do front do wrapper (DS, componentes, animação, UI, UX, a11y, responsivo) pelo squad enxuto da proposta 2.
---

Rode a revisão do front descrita em `docs/design/squad-revisao/proposta-2-squad-enxuto.md`. Escopo extra (opcional): $ARGUMENTS

Regras para todos os agentes: modo auditoria, sem editar código (só podem atualizar os próprios docs em `docs/design/`); varrer `apps/host/src` inteiro, não só um diff; devolver achados no formato `ID | área | severidade | rota | arquivo:linha | problema | correção | dono sugerido` e listar o que não foi verificado. No máximo 3 agentes ao mesmo tempo.

1. Onda 1, em paralelo: `ui-guardiao-tokens`, `motion-designer`, `a11y-auditor` (este com a skill `web-design-guidelines`).
2. Onda 2, em paralelo, recebendo os achados da onda 1 para não repetir: `ux-arquiteto-jornadas` e `ui-critico-visual`.
3. Consolidar, sem duplicados, em `docs/design/revisao/AAAA-MM-DD.md` (data de hoje): resumo por área, tabela consolidada, top 10 e lacunas.
4. Onda 3, verificação renderizada: `ui-critico-visual` com o dev server em http://localhost:5173 (subir com `npm run dev` se não estiver; não fazer login). Tirar screenshots com `node .claude/scripts/shoot.mjs "<rotas>" "<WxH,...>"` (Node 22; `OUT=` pasta no scratchpad; `THEME=light`, `RAIL=rail-expanded`, `RM=reduce`, `FULL=1` quando útil). Rotas de `routes/index.ts`; tamanhos 390x844, 768x1024, 1024x768, 1440x900, 2038x1100 e landscape 844x390, mais tema light e rail expandido. Abrir as imagens e devolver: (a) achados do relatório confirmados/refutados/parciais com o png de evidência; (b) achados novos `VIS-NN` no formato comum + largura e png. Anexar a seção "Verificação renderizada" ao relatório e ajustar o top 10.
5. Devolver ao usuário só o top 10 e o caminho do relatório. Correções ficam para `fe-dev-shell` / `fe-dev-microapps` depois que o usuário priorizar.
