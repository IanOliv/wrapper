# Terceiros instalados no projeto

Origem e remoção de cada plugin/skill de terceiros. Instalados em 2026-12-20.

## frontend-design (plugin Anthropic)

- Origem: marketplace `claude-plugins-official`, `./plugins/frontend-design`, versão 1.1.1, commit `c9308d8f85c000000000f9626e1ab5edf3e18c98`.
- Ativado em `.claude/settings.json` (`enabledPlugins`); os arquivos ficam no cache do usuário (`~/.claude/plugins/cache/claude-plugins-official/frontend-design/1.1.1`).
- Remover: `claude plugin uninstall frontend-design@claude-plugins-official --scope project`

## web-design-guidelines (Vercel)

- Origem: https://github.com/vercel-labs/agent-skills, pasta `skills/web-design-guidelines`, commit `18e8440f8e9eebe072fe1617bf19af957e942a97`.
- Só Markdown (SKILL.md + `references/command.md`); sem scripts e sem acesso à rede.
- Remover: `rm -rf .claude/skills/web-design-guidelines`

## UI/UX Pro Max (não instalado)

- Origem avaliada: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill, commit `80fd422b1306cf0f0680810561858a2c22d9f877`.
- A skill `design` não foi instalada: é de logo/CIP/banner/slides (não de revisão de UI/UX), depende de scripts Python que chamam APIs externas (Gemini, Atlas Cloud, MuAPI, MartLLM) e leem `.env` de `~/.claude/` e `~/.claude/skills/`.
- A skill de UI/UX do mesmo repo é `ui-ux-pro-max` (busca local em CSV via scripts Python); não foi revisada nem instalada.
