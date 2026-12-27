---
name: criar-ingredient
description: Cria o repo local de um novo ingredient (microfrontend remoto via Module Federation) a partir do template ingredient. Use quando o usuário pedir "criar ingredient X", "novo ingredient", "gerar ingredient-{nome}".
argument-hint: <nome-do-ingredient>
---

# Criar ingredient

Gera `/mnt/dados/github/0xHackerSpace/ingredient-{slug}` a partir do template `/mnt/dados/github/0xHackerSpace/ingredient` (branch `origin/feat/module-federation-component-template`), sem histórico git do template.

## Uso

```bash
.claude/skills/criar-ingredient/criar-ingredient.sh "<nome>" [diretorio-base]
```

- `<nome>` é obrigatório. Se faltar, pergunte ao usuário. Vira slug kebab-case (sem acento; `ingredient-` inicial é ignorado). O slug precisa começar com letra.
- `[diretorio-base]` é opcional (padrão `/mnt/dados/github/0xHackerSpace`); serve para testes. As portas já usadas são sempre lidas de `0xHackerSpace/ingredient-*`.

## O que o script faz

1. Deriva: app `apps/{slug}`, remote `{slug_snake}_remote`, módulo PascalCase, variável `{SLUG_SNAKE}_REMOTE_URL`, porta = primeira livre a partir de 5177 (olha os `vite.config.ts` dos `ingredient-*` e as portas em escuta).
2. Aborta se a pasta destino já existir.
3. Extrai o template com `git archive | tar`, renomeia pastas e arquivos (`component-template`, `Example`) e troca os nomes e a porta nos arquivos de `apps/`, `package.json`, `package-lock.json`, `README.md`, `e2e/` e `playwright.config.ts`. `docs/` e `.github/` ficam iguais ao template.
4. `git init -b main`, `npm install`, `format`, `typecheck`, `lint`, `test`, `build` (Node 22 via nvm). Qualquer falha interrompe o script.

Não commita, não cria repo remoto, não faz push: só quando o usuário pedir.

## Depois de rodar

Reporte o caminho, a porta e o resultado dos passos. Sugira, sem aplicar, esta entrada para `apps/host/public/remotes.manifest.local` do wrapper:

```json
{
  "id": "{slug}-remote",
  "name": "{slug_snake}_remote",
  "type": "module",
  "entry": "http://localhost:{porta}/remoteEntry.js",
  "module": "{Pascal}",
  "nav": {
    "title": "{Nome}",
    "icon": "{IconeAllowlist}",
    "group": "labs",
    "description": "{descrição curta}",
    "aliases": ["{slug}"]
  }
}
```

- O ícone precisa estar na allowlist de `apps/host/src/remotes/icons.ts`; senão, inclua-o lá antes.
- `nav.fullBleed` (boolean) é opcional: pede página sem padding do shell.
- Formato conferido nos itens existentes do manifest (`feature_flag_remote`, `arfiti_remote`).
