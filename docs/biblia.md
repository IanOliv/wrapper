# Bíblia do produto: Wrapper

Fonte da verdade do produto. Dona: squad Produto (`produto-curador-biblia`). Seções sem validação ficam como `TODO (squad Produto)`.

## Conceito

TODO (squad Produto). Fato técnico: shell PWA único que hospeda microapps e remotes federados (`AGENTS.md`).

## Propósito

TODO (squad Produto)

## Público

TODO (squad Produto)

## Princípios

- Shell único: a navegação, o tema, as notificações e a sessão pertencem ao shell; os módulos só ocupam a área de conteúdo.
- "Micro" = microapp: algo pequeno, com estrutura própria, carregável de forma independente e integrável a um sistema maior (`Doc.md`).
- Experimentos ficam em Labs; destinos primários em Modules.
- TODO (squad Produto): demais princípios.

## Catálogo de microapps

Fonte das rotas: `apps/host/src/routes/index.ts`; remotes: `remotes-manifest/remotes.manifest.json`. Propósito e status de produto a validar.

| Microapp               | Rota                     | Grupo   | Permissão     | Status                                                                                     | Propósito                                                                                                                 |
| ---------------------- | ------------------------ | ------- | ------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Cards (feed)           | `/card`, `/card/:id`     | Modules | n/a           | no ar                                                                                      | TODO (squad Produto)                                                                                                      |
| SmartToir              | `/SmartToir`             | Modules | n/a           | no ar; backend fixo em `localhost:3000`                                                    | TODO (squad Produto)                                                                                                      |
| ARfiti                 | `/ARfiti`                | Labs    | n/a           | experimental                                                                               | TODO (squad Produto)                                                                                                      |
| BeerPong               | sem rota                 | n/a     | n/a           | sem rota (store `beerPong` existe)                                                         | TODO (squad Produto)                                                                                                      |
| DeckArea (DeckBoard)   | `/Deck`                  | Labs    | n/a           | experimental                                                                               | TODO (squad Produto)                                                                                                      |
| DeckBoardSession       | `/deck-board-session`    | Labs    | n/a           | experimental                                                                               | TODO (squad Produto)                                                                                                      |
| DeckDevelopment        | `/deck-development`      | Labs    | n/a           | experimental (bancada de motion)                                                           | TODO (squad Produto)                                                                                                      |
| Stage                  | `/Stage`                 | Labs    | n/a           | experimental                                                                               | TODO (squad Produto)                                                                                                      |
| Chat (remote)          | `/modules/chat`          | Modules | `ai:chat`     | remote federado                                                                            | TODO (squad Produto)                                                                                                      |
| Generative UI (remote) | `/modules/generative-ui` | Labs    | `ai:generate` | experimental; MVP local, ainda fora do manifest (produção depende de `IanOliv/wrapper#23`) | Tela gerada por modelo em OpenUI Lang, renderizada só com componentes do catálogo do remote (sem iframe, sem HTML livre). |

Telas de conta: `/Login`, `/Register` (oculta), `/Profile`. Dev: `/__tokens`.

## Escopo

TODO (squad Produto)

## Fora de escopo

TODO (squad Produto)

## Permissões

Formato `resource:action`, checado contra a sessão (`apps/host/src/store/session/index.ts`). Gate de nav por `nav.requiredPermission` nos remotes.

| Permissão     | Onde                   | Descrição                                                           |
| ------------- | ---------------------- | ------------------------------------------------------------------- |
| `ai:chat`     | remote `chat`          | acesso ao chat                                                      |
| `ai:generate` | remote `generative-ui` | gerar telas no Generative UI; só profile Admin (mesmo de `ai:chat`) |

TODO (squad Produto): perfis e demais permissões (ver `docs/contracts/permissions.md` quando existir).

## Glossário

- **Microapp / micro**: unidade pequena e independente integrada ao shell.
- **Módulo (Modules)**: destino primário de navegação.
- **Labs**: área de experimentos, marcados como experimental.
- **Remote**: microapp federado carregado em runtime a partir do manifest.
- **Shell**: estrutura fixa (rail/bottom bar, header, ⌘K) que hospeda tudo.

## Histórico de mudanças

| Data       | Mudança                                                                                                                                                                             | Autor         |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| 2026-12-16 | Esqueleto criado                                                                                                                                                                    | squad Produto |
| 2026-12-27 | Registrados o remote Generative UI (Labs, experimental) e a permissão `ai:generate`; OpenUI Lang substitui o contrato antigo de iframe (`0xHackerSpace/ingredient-generative-ui#1`) | squad Produto |
