# Checklist de acessibilidade (WCAG 2.1 AA básico)

Mantido por `a11y-auditor`. Não corrige código: cada achado vai para `fe-dev-*`, `fe-integrador-remotes` ou `ui-guardiao-tokens`.
Auditoria onda 1 (estática, sem navegador): 2026-12-20. Regras de apoio: `.claude/skills/web-design-guidelines`.

## Contraste calculado (WCAG, razão)

| Par | Dark | Light |
| --- | --- | --- |
| textPrimary / surface | 12,6 a 15,6 | 13,8 a 17,0 |
| textSecondary / surface | 5,3 a 6,5 | 5,3 a 6,5 |
| primary / surface | 7,4 a 9,2 | 5,5 a 6,8 |
| error, warning, success, info / surface | >= 5,6 | >= 4,3 (success em `sunken`/`tint`) |
| textDisabled / surface | 2,3 a 2,9 (exempto se desabilitado) | 1,6 a 2,0 |
| borderControl / superfície (1.4.11, mín. 3) | 1,5 a 1,9 FALHA | 1,2 a 1,5 FALHA |
| link (primary) / texto circundante secundário (1.4.1, mín. 3) | 1,41 FALHA | 1,03 FALHA |

## Checklist por rota

Legenda: [x] ok, [!] com achado, [?] não verificado em runtime.

| Rota | Teclado/foco | Rótulos/aria | Contraste | Headings | Live regions | Motion |
| --- | --- | --- | --- | --- | --- | --- |
| Shell (todas) | [!] A11Y-04,13 | [x] | [!] A11Y-03 | [!] A11Y-07 | [x] | [x] |
| /login, /register | [x] | [!] A11Y-09 | [x] | [x] | [x] | [x] |
| /account/change-password | [!] A11Y-10 | [!] A11Y-09 | [x] | [x] | [?] | [x] |
| /profile | [x] | [x] | [x] | [!] A11Y-07 | [x] | [x] |
| /card, /card/:id | [x] | [!] A11Y-06 | [!] A11Y-14 | [x] | [x] | [x] |
| ⌘K (CommandPalette) | [x] | [!] A11Y-02 | [x] | [x] | [!] A11Y-02 | [x] |
| MoreSheet / AccountMenu | [x] MUI trap | [x] | [x] | [x] | [x] | [x] |
| Atalhos (HotKeys) | [!] A11Y-12 | [x] | [x] | [x] | [x] | [x] |
| 404 / ErrorScreen | [!] A11Y-12 | [x] | [x] | [!] A11Y-07 | [!] A11Y-16 | [x] |
| /__tokens | [?] | [?] | [?] | [x] | [x] | [x] |
| ARfiti | [!] A11Y-15,19 | [x] | [?] | [?] | [?] | [x] reduced |
| DeckDevelopment | [!] A11Y-05,08 | [!] A11Y-08 | [?] | [?] | [x] | [?] |
| DeckBoardSession | [!] A11Y-11 | [!] A11Y-11 | [?] | [?] | [!] A11Y-11 | [?] |
| BeerPong | [!] A11Y-18 | [!] A11Y-18 | [!] A11Y-18 | [?] | [x] | [x] |
| SmartToir, Stage, DeckArea | [?] | [?] | [?] | [?] | [x] SmartToir `role=status` | [?] |

## Achados

Ver tabela completa A11Y-01 a A11Y-20 no relatório da auditoria (resumo abaixo, mesmos IDs).

| ID | Sev. | Arquivo:linha | Resumo | Dono |
| --- | --- | --- | --- | --- |
| A11Y-01 | alta | `apps/host/index.html:11`, `theme/themes.ts:193` | viewport `user-scalable=no`/`maximum-scale=1` e `touch-action: pan-x pan-y` bloqueiam zoom (1.4.4) | fe-dev-shell |
| A11Y-02 | alta | `sections/CommandPalette/CommandPalette.tsx:126,135`, `Row.tsx:28` | combobox sem `aria-controls`/`aria-expanded`/`aria-activedescendant`; opções sem `id` | fe-dev-shell |
| A11Y-03 | média | `theme/tokens.ts` (borderControl) | borda de input/controle abaixo de 3:1 em ambos os temas (1.4.11) | ui-guardiao-tokens |
| A11Y-04 | média | `routes/Pages`, `sections/Shell/Shell.tsx:53` | sem skip link, sem gestão de foco na troca de rota | fe-dev-shell |
| A11Y-05 | alta | `Micro/DeckDevelopment/BezierEditor.tsx:120-124` | `role=slider` sem teclado nem `aria-valuenow/min/max` | fe-dev-microapps |
| A11Y-06 | média | `components/Card/Detail.tsx:35-39,72` | Modal sem `role=dialog`/`aria-modal`; botão Close ilegível no tema light | fe-dev-shell |
| A11Y-07 | média | `sections/Header/Header.tsx:57`, `ErrorScreen.tsx:56`, `User/Profile/Item.tsx:100` | h4 no header antes de h1; telas sem h1 | fe-dev-shell |
| A11Y-08 | alta | `Micro/DeckDevelopment/Layers.tsx:63,101,123` | `role=button` com `tabIndex=-1` dentro de botão: ações inalcançáveis por teclado | fe-dev-microapps |
| A11Y-09 | média | `User/Login|Register|ChangePassword/Item.tsx` | erro não ligado ao campo (`aria-invalid`, `aria-describedby`), sem foco no erro | fe-dev-shell |
| A11Y-10 | média | `User/ChangePassword/Item.tsx:117,148` | `autoFocus` em mobile; foco perdido ao trocar form por `role=status` | fe-dev-shell |
| A11Y-11 | alta | `Micro/DeckBoardSession/*` | jogo operável só por mouse/toque (div com onClick), foco sem anel na raiz, sem aria | fe-dev-microapps |
| A11Y-12 | média | `HotKeys.tsx:70`, `NotFound.tsx:49` | `Box onClick` sem teclado/role | fe-dev-shell |
| A11Y-13 | média | `theme/themes.ts:463` (MuiLink) | link só por cor (1,41:1 dark, 1,03:1 light) e underline só no hover | ui-guardiao-tokens |
| A11Y-14 | baixa | `Detail.tsx:72` | fundo fixo `rgba(15,17,25,.5)` ignora tema | ui-guardiao-tokens |
| A11Y-15 | baixa | `ARfiti/Map.tsx:153,209,237` | alvos 34px (< 44px) | fe-dev-microapps |
| A11Y-16 | baixa | `ErrorScreen.tsx` | erro de rota/chunk sem `role=alert`/foco | fe-dev-shell |
| A11Y-17 | média | `Micro/DeckDevelopment/Item.tsx:108-123` | keydown global de Espaço/Delete ignora botões focados | fe-dev-microapps |
| A11Y-18 | média | `Micro/BeerPong/Items.tsx:31`, `styles.css:37` | input só com placeholder, `outline: none`, branco sobre `#f00` 4,0:1 | fe-dev-microapps |
| A11Y-19 | média | `ARfiti/ScanFlow.tsx:431` | `aria-modal` sem trap/foco inicial | fe-dev-microapps |
| A11Y-20 | baixa | `Loading.tsx:9`, `index.html:2` | `aria-label` em div sem role; `lang="en"` com conteúdo pt-BR no DeckBoardSession | fe-dev-shell |

## Não verificado

Runtime (leitor de tela, navegação real por Tab), `/__tokens`, SmartToir, Stage, DeckArea, Camera, remotes federados, contraste de cores hard-coded dos microapps.
