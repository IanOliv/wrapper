@AGENTS.md

## Específico do Claude

- Delegue por squad aos subagentes de `.claude/agents/` (prefixos `produto-`, `ux-`/`ui-`/`motion-`/`a11y-`, `fe-`, `be-`, `ops-`/`sec-`/`qa-`/`auditor-`).
- `docs/biblia.md` é a fonte da verdade do produto; só `produto-curador-biblia` a altera. Conflito entre pedido e bíblia: pare e pergunte.
- Não edite `package-lock.json`/`yarn.lock` à mão. Commit e push só quando o usuário pedir.
