# Generative UI: jornada, estados e tema

Spec de design do remote `generative-ui` (repo `0xHackerSpace/ingredient-generative-ui`, issue #4 / GUI-03). Consumido pela issue #7 (área da saída), que implementa a seção "Área da saída" abaixo.

Base: código da `main` do remote em `1568557` (PRs #12 a #15) e `apps/host/src/theme/` do wrapper. Cada seção separa **Hoje** (já existe no remote) de **#7** (a implementar). Strings de UI ficam em inglês, como no código.

## Contexto

- O remote recebe um prompt, chama `POST {VITE_AI_API_URL}/v1/generative-ui` (body `{prompt}`, máx. 4000 chars, `Authorization: Bearer <token>`) e renderiza o OpenUI Lang que chega em stream de texto (sem SSE).
- Catálogo fechado (`catalog.ts`): `Stack`, `Card`, `TextContent`, `Button`, `Table`, `BarChart`, `Form`, `Input`. Nada fora dele é renderizado.
- Ações do modelo (`actions.ts`): `@OpenUrl` abre só `https:` em nova aba com `noopener,noreferrer`; `@ToAssistant` só preenche o campo de prompt, nunca envia.
- Permissão `ai:generate` (só profile Admin). O host passa `theme` e `token` como props (`HostRemoteProps`). A prop `token` pode sair com a LOGIN-16 (cookie de sessão); o design não depende dela.
- O remote roda no mesmo documento do host (Module Federation, sem iframe): o CSS global do host (`CssBaseline`, regra de reduced motion) também vale para ele. MUI, Emotion e Recoil não cruzam a fronteira.

## Navegação

| Campo (manifest)         | Valor                                                                                                                 |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `id`                     | `generative-ui` (rota `/modules/generative-ui`)                                                                       |
| `nav.title`              | `Generative UI`                                                                                                       |
| `nav.group`              | `labs`                                                                                                                |
| `nav.icon`               | `ChatTeardropDots` (`Sparkle` seria melhor, mas não está na allowlist de `remotes/icons.ts`; trocar exige PR no host) |
| `nav.aliases`            | `generative-ui`, `genui`, `ui`, `generate screen`, `gerar tela`                                                       |
| `nav.description` (⌘K)   | `Describe a screen and get it built from the component catalog.`                                                      |
| `nav.requiredPermission` | `ai:generate`                                                                                                         |
| `nav.fullBleed`          | `true` (o remote aplica o próprio gutter; sem isso o padding do `<main>` soma ao do remote)                           |

## Jornada

Persona: Admin que quer um rascunho de tela (dashboard, tabela, formulário) a partir de uma descrição.

### Desktop (Rail, >= 768 px)

1. Abre pelo Rail, grupo Labs, item "Generative UI", ou por ⌘K digitando um alias.
2. Vê o título, o campo "Prompt" e o botão "Generate". O foco não é movido automaticamente.
3. Escreve o pedido e envia (Enter ou botão).
4. Vê "Generating…" até o primeiro chunk; depois a tela cresce na região "Generated screen" enquanto o stream chega.
5. Ao fim, interage com a tela gerada: links `https` abrem em nova aba; botões `@ToAssistant` colocam um texto no campo de prompt para ele revisar e enviar.
6. Pode refinar o prompt e gerar de novo; a saída anterior é substituída.

### Mobile (BottomBar + More, < 768 px)

1. Labs não fica na BottomBar: abre o More sheet, grupo Labs, "Generative UI". ⌘K não existe no toque; o caminho é só o More.
2. O resto da jornada é igual. Formulário em linha; campo e botão ficam lado a lado até 360 px.
3. A saída ocupa a largura toda; `Stack` em linha quebra (`flex-wrap`), `Card` tem base 240 px, `Table` rola na horizontal dentro do próprio wrapper. A página nunca rola na horizontal.

### Sem permissão

- Sem `ai:generate` (ou deslogado), o item some do Rail, More e ⌘K.
- Por URL direta, o host (`DynamicModule`) mostra a tela de cadeado ("Sign in to use Generative UI." ou "Generative UI isn't enabled for your account.") e não monta o remote.
- Se o token expirar com a tela aberta, o remote mostra o erro 401 (ver Estados).

## Estados

`status` em `GenerativeUi.tsx`: `idle | loading | streaming | done | error`.

| Estado                        | O que aparece (Hoje)                                                                 | Anúncio a leitor de tela                                                |
| ----------------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| idle                          | Texto mudo: "Nothing generated yet. Describe a dashboard, table or form above."      | nenhum                                                                  |
| loading                       | `<p role="status">Generating…</p>`; botão desabilitado                               | "Generating…" (polite)                                                  |
| streaming                     | Região "Generated screen" crescendo; botões e inputs gerados desabilitados até o fim | nenhum (de propósito, ver A11y)                                         |
| done                          | Saída completa, interativa                                                           | **#7**: "Screen generated."                                             |
| done, partes descartadas      | Saída + "Some parts of the answer were invalid and were left out." (`role="status"`) | sim (polite)                                                            |
| done, resposta vazia          | **Hoje nada aparece** (sem região e sem texto)                                       | **#7**: "The model returned nothing. Try rephrasing." (`role="status"`) |
| error antes de qualquer chunk | `<p role="alert">{mensagem} [Try again]</p>`                                         | sim (assertive)                                                         |
| error no meio do stream       | Saída parcial mantida + alerta com "Try again"                                       | sim (assertive)                                                         |

Mensagens de erro (`generator.ts`):

| Causa                                        | Mensagem                                                           |
| -------------------------------------------- | ------------------------------------------------------------------ |
| 401                                          | `Session expired. Sign in again.`                                  |
| 403                                          | `You do not have permission to generate screens.`                  |
| 429 (ou 500 com "429"/"rate limit" no texto) | `Rate limit reached. Try again in a few moments.`                  |
| 502 `upstream_error` e demais 4xx/5xx        | `error.message` do worker, ou `Generation failed (HTTP <status>).` |
| 60 s sem resposta nem chunk                  | `The generation service took too long to respond. Try again.`      |
| corpo vazio                                  | `Empty response from the generation service.`                      |

## Área da saída (contrato para a #7)

Container único da tela gerada. Tudo o que o `Renderer` produz fica dentro dele.

**Hoje:** `<section aria-label="Generated screen">` só existe quando `response` não está vazio; sem `aria-busy`, sem largura máxima, sem anúncio de fim.

**#7 deve garantir:**

1. **Elemento:** `<section aria-label="Generated screen" aria-busy={busy}>`. `aria-busy="true"` em `loading` e `streaming`, `false` nos demais.
2. **Quando existe:** do primeiro chunk até a próxima geração. Nova geração limpa a região (mesmo comportamento de hoje). Em erro no meio do stream, a região fica com a saída parcial.
3. **Sem `aria-live` na região:** o stream reescreveria tudo a cada chunk. Os anúncios vão num `role="status"` irmão, fora da região.
4. **Anúncio de fim:** ao entrar em `done`, um `role="status"` diz "Screen generated." (ou a mensagem de partes descartadas, ou a de resposta vazia). Um anúncio por geração.
5. **Foco:** não mover o foco ao terminar. A região recebe `tabIndex={-1}` só para permitir foco programático futuro (ex.: atalho "ir para a saída"); não entra na ordem de Tab.
6. **Largura:** `width: 100%`, `max-width: 1600px` (`content.max`), `min-width: 0`. Formulário e mensagens de status: `max-width: 960px` (`content.narrow`).
7. **Overflow:** a região não rola. Só `Table` rola na horizontal (já tem `overflow-x: auto`). Em 360 px não pode haver rolagem horizontal da página.
8. **Espaço:** `margin-top: 24px` (`space.gutter`) entre formulário e região; mensagens de status abaixo da região com `margin-top: 16px` (`space.card`). Sem borda nem fundo próprios: os `Card` gerados dão a estrutura.
9. **Gutter do remote** (com `fullBleed`): padding 16 px abaixo de 600 px de largura, 24 px acima (`space.card` / `space.gutter`). Hoje é 24 px fixo.
10. **Interação durante o stream:** botões e inputs gerados ficam `disabled` até `done` (já existe via `useIsStreaming`).

Aceite da #7: e2e (mock generator) confere `aria-busy` true durante o stream e false no fim, o `role="status"` com "Screen generated.", a mensagem de resposta vazia e a ausência de rolagem horizontal em 360 px.

## Tema: CSS vars

O remote lê só um recorte do tema MUI (`HostTheme` em `types.ts`) e o converte em vars `--gui-*` (`theme.ts`) no elemento raiz. Todo componente usa só essas vars.

### Existentes

| Var            | Origem no tema do host       | Token (`theme/tokens.ts`) dark / light |
| -------------- | ---------------------------- | -------------------------------------- |
| `--gui-bg`     | `palette.background.default` | `ground` `#0F1119` / `#F4F4F7`         |
| `--gui-paper`  | `palette.background.paper`   | `surface1` `#161826` / `#FDFDFF`       |
| `--gui-text`   | `palette.text.primary`       | `textPrimary` `#E9E9ED` / `#1A1C24`    |
| `--gui-muted`  | `palette.text.secondary`     | `textSecondary` `#9397AB` / `#595D6C`  |
| `--gui-line`   | `palette.divider`            | `borderSubtle` `#232532` / `#E4E5EE`   |
| `--gui-accent` | `palette.primary.main`       | `primary` `#B5ABFC` / `#5D5294`        |
| `--gui-radius` | `shape.borderRadius`         | `radius.default` 8 px                  |
| `--gui-font`   | `typography.fontFamily`      | `fontFamily.sans`                      |

### Novas (#7 ou PR de tema do remote)

| Var                  | Origem proposta                                                           | Por quê                                                                                                     |
| -------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `--gui-on-accent`    | `palette.primary.contrastText` (fallback `#111` no dark, `#fff` no light) | Hoje o texto sobre `--gui-accent` é `#111` fixo. No light (`#5D5294`) dá cerca de 2,8:1, abaixo de 4,5:1.   |
| `--gui-line-card`    | `shell.border.card` (fallback `--gui-line`)                               | Borda de `Card`. `borderSubtle` no dark é igual a `surface3` e some sobre `surface1`.                       |
| `--gui-line-control` | `shell.border.control` (fallback `palette.text.secondary`)                | Borda de `Input` e do campo de prompt. Controle precisa de 3:1 (WCAG 1.4.11); `borderSubtle` não chega.     |
| `--gui-error`        | `palette.error.main`                                                      | Texto do alerta de erro. Hoje usa a cor de texto comum.                                                     |
| `--gui-focus`        | `palette.primary.main`                                                    | Anel de foco: `outline: 2px solid var(--gui-focus); outline-offset: 2px` em botões, inputs e links gerados. |

`shell` é campo próprio do tema do wrapper (`theme/themes.ts`); o remote deve tipá-lo como opcional em `HostTheme` e cair no fallback quando o host não o mandar (standalone, outros hosts). O modo (`palette.mode`) troca ao vivo, sem reload.

### Escala

Sem acesso aos tokens do host, o remote usa os mesmos valores em px: espaço 4, 8, 12, 16, 24, 32, 48; raio `--gui-radius` (8) e 4 só em barras do `BarChart` (`radius.chip`). Fora da escala hoje: `gap: 6` e `fontSize: 13` no `BarChart`/`Input`, a alinhar quando a #7 tocar nesses componentes.

## Motion

- O remote não anima nada; o crescimento da saída no stream é o próprio feedback. Não adicionar fade nem rise na região (`motion.md`: conteúdo nunca faz fade).
- Se um dia houver animação, usar as durações de `motion` (ex.: `state` 140 ms) e respeitar `prefers-reduced-motion`. O fallback CSS global do host já zera `animation`/`transition` no mesmo documento; o `MotionConfig` do host não alcança o remote (framer-motion não é compartilhado).
- Os tokens de motion não chegam pelo `HostTheme` hoje (`theme.shell.motion` existe, mas não é lido). Só tipar quando houver uso.

## A11y

- Campo de prompt com `aria-label="Prompt"`; botão "Generate" desabilitado com prompt vazio ou durante a geração.
- Região "Generated screen" sem live region; anúncios por `role="status"` (progresso, fim, descarte, vazio) e `role="alert"` (erro).
- `BarChart`: cada barra com `role="img"` e `aria-label="<label>: <valor>"` (existe).
- `Input` gerado com `<label htmlFor>` (existe).
- Foco visível em todo controle gerado (`--gui-focus`, ver acima). Ordem de Tab: prompt, Generate, mensagens com "Try again", controles da saída.
- Texto do modelo sempre como nó de texto React; nunca `dangerouslySetInnerHTML` (coberto por `security.test.tsx`).

## Divergências entre brief e código

- 429: o worker manda `Retry-After`, mas o remote mostra mensagem fixa e não o usa (não diz quanto esperar nem desabilita o botão).
- Timeout de 60 s é de inatividade (reinicia a cada chunk), não tempo total.
- O README do remote descreve o erro como string; o worker manda `{error:{message,type}}`. O código aceita os dois.
- Limite de 4000 chars do prompt não é aplicado no campo (sem `maxLength` nem contador); o worker é quem recusa.

## Fora de escopo

Botão de cancelar durante o stream, histórico de gerações (#11), uso do `Retry-After` e contador de caracteres. Cada um vira issue própria se o Ian quiser.
