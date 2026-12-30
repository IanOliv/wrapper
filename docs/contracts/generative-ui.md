# Contrato: Generative UI (`POST /v1/generative-ui`)

Transforma um prompt em uma tela descrita em OpenUI Lang. O consumidor é o remote [`ingredient-generative-ui`](https://github.com/0xHackerSpace/ingredient-generative-ui).

Origem: `wrapper-api` (`terraform/workers/ai/`, branch `main`), ADR 0030 e migration `0030` daquele repo. Se este documento e o código divergirem, vale o código.

## Rota

```
POST https://dev-ai.0xhackerspace.workers.dev/v1/generative-ui
```

| Header          | Valor                                                 |
| --------------- | ----------------------------------------------------- |
| `Authorization` | `Bearer <JWT>` com a permissão `ai:generate`          |
| `Content-Type`  | `application/json` (recomendado; o worker não valida) |

CORS: `Access-Control-Allow-Origin: *`, com `Content-Type` e `Authorization` liberados. `OPTIONS` responde `204`. Outro método nesta rota responde `404`.

O remote lê a URL base de `VITE_AI_API_URL`; com ela vazia, usa um gerador mock local e não chama o endpoint.

## Request

```json
{ "prompt": "Painel de vendas por região com gráfico e tabela" }
```

| Campo    | Tipo   | Regra                                                                                    |
| -------- | ------ | ---------------------------------------------------------------------------------------- |
| `prompt` | string | Obrigatório, não pode ser só espaços, máximo de 4000 caracteres (`length` do JavaScript) |

Outros campos são ignorados. Modelo, temperatura e tamanho de saída são definidos no worker.

```bash
curl -N https://dev-ai.0xhackerspace.workers.dev/v1/generative-ui \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Painel de vendas por região"}'
```

## Response `200`

`Content-Type: text/plain; charset=utf-8`, `Cache-Control: no-cache`. O corpo é o texto OpenUI Lang em stream, sem SSE e sem envelope JSON.

```
root = Stack([title, chart, table], "column", "medium")
title = TextContent("Vendas por região", "heading")
chart = BarChart(["Norte", "Sul", "Leste"], [120, 90, 150], "Unidades")
table = Table(["Região", "Unidades"], [["Norte", 120], ["Sul", 90], ["Leste", 150]])
```

Regras para o cliente:

- Os chunks são deltas do modelo. Um chunk pode terminar no meio de uma linha ou de um caractere UTF-8: use um decoder em modo stream (`TextDecoderStream`).
- Não há marcador de fim. O fim do corpo encerra a resposta.
- Se o modelo falhar depois do início, o status já é `200` e a conexão é abortada: a leitura do corpo lança erro. O texto recebido até ali é parcial.
- Fim normal do corpo não garante programa completo: ao atingir o limite de saída, o stream fecha sem erro.
- O worker não valida nem filtra o texto do modelo. "Só OpenUI Lang, sem cerca markdown" é instrução do system prompt, não garantia. O cliente faz o parse e ignora componentes desconhecidos.

### Componentes disponíveis

Catálogo de `apps/generative-ui/src/GenerativeUi/catalog.ts` no remote. Os argumentos são posicionais; `?` marca opcional.

```
Stack(children: (TextContent | Button | Table | BarChart | Form | Card)[], direction?: "column" | "row", gap?: "small" | "medium" | "large")
Card(title: string, children: (TextContent | Button | Table | BarChart | Form)[])
TextContent(text: string, size?: "small" | "default" | "large" | "heading")
Button(label: string, action?: ActionExpression, variant?: "primary" | "secondary")
Table(columns: string[], rows: (string | number)[][])
BarChart(labels: string[], values: number[], title?: string)
Form(name: string, children: (Input | Button)[])
Input(name: string, label: string, placeholder?: string, type?: "text" | "number" | "email")
```

O programa começa em `root = Stack(...)`. Ações de `Button`: `@ToAssistant(message, context?)` e `@OpenUrl(url)` (o prompt pede apenas URLs `https`).

O system prompt do worker (`lib/generative-ui-prompt.mjs`) é gerado a partir desse catálogo. Ao mudar o catálogo no remote, é preciso regenerar o arquivo no `wrapper-api`; nada detecta a diferença automaticamente.

## Erros

Antes do início do stream, o erro vem em JSON:

```json
{
  "error": {
    "message": "Missing required permission: ai:generate",
    "type": "invalid_request_error"
  }
}
```

| Status | `type`                  | Quando                                                      | `message`                                                                                          |
| ------ | ----------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `400`  | `invalid_request_error` | JSON inválido, `prompt` ausente, vazio ou não string        | `prompt is required and must be a non-empty string`                                                |
| `400`  | `invalid_request_error` | `prompt` longo demais                                       | `prompt must be at most 4000 characters`                                                           |
| `401`  | `invalid_request_error` | Sem token, header mal formado, token inválido ou expirado   | `Missing authorization token`, `Invalid authorization header format` ou `Invalid or expired token` |
| `403`  | `invalid_request_error` | Token sem `ai:generate`                                     | `Missing required permission: ai:generate`                                                         |
| `429`  | `rate_limit_error`      | Limite por usuário                                          | `Rate limit exceeded for /v1/generative-ui, retry in 60 seconds`                                   |
| `429`  | `rate_limit_error`      | Limite do provedor (OpenRouter)                             | `OpenRouter request failed (429): ...`                                                             |
| `502`  | `upstream_error`        | OpenRouter respondeu com erro                               | `OpenRouter ...`                                                                                   |
| `500`  | `invalid_request_error` | Worker sem configuração ou falha inesperada antes do stream | `Generative UI not configured`, `JWT_SECRET not configured`, `AI model error: ...` entre outras    |

Ordem das checagens: autenticação e permissão, limite por usuário, configuração, corpo. Assim, `401` e `403` não consomem cota; uma requisição com `400` consome.

## Limites

| Limite             | Valor                                  |
| ------------------ | -------------------------------------- |
| Prompt             | 4000 caracteres                        |
| Saída              | 4096 tokens                            |
| Requisições        | 10 por 60 s por usuário (`sub` do JWT) |
| Timeout no worker  | nenhum definido no código              |
| Timeout no cliente | 60 s de inatividade                    |

- **Timeout**: o remote desiste após 60 s sem resposta ou sem um novo chunk. O contador reinicia a cada chunk, então não é um limite para a duração total.
- **Limite por usuário**: contado por localização da Cloudflare e eventualmente consistente. Protege contra loop de cliente; não é cota exata. Se o binding `GENERATIVE_UI_RATE_LIMITER` não existir, a rota funciona sem limite.
- **`Retry-After`**: `60` no limite por usuário; no limite do provedor, só é enviado se o OpenRouter informar. O worker não envia `Access-Control-Expose-Headers`, então JavaScript no browser, em outra origem, não consegue ler esse header. No front, espere 60 s antes de tentar de novo.

## Permissão `ai:generate`

Separada de `ai:chat`: ter `ai:chat` não libera esta rota. No MVP, só o profile Admin a recebe.

Seed na migration `terraform/migrations/0030_seed_ai_generate_permission.sql` do `wrapper-api`:

| Tabela                | `id`                   | Conteúdo                                  |
| --------------------- | ---------------------- | ----------------------------------------- |
| `permissions`         | `perm-ai-generate`     | `resource = ai`, `action = generate`      |
| `profile_permissions` | `pp-admin-ai-generate` | `profile-admin` recebe `perm-ai-generate` |

A migration usa `INSERT OR IGNORE` (idempotente). Tokens emitidos antes dela não trazem `ai:generate`: é preciso fazer login de novo.

## Modelo

Definido pela variável `GENERATIVE_UI_MODEL` do worker (em dev, `openrouter/nvidia/nemotron-3.5-super-vl:free`), com temperatura `0.2`. Trocar o modelo não muda o contrato, mas muda as falhas possíveis: `429` e `502` vêm do caminho OpenRouter; com um modelo Workers AI (`@cf/...`), a falha antes do stream vira `500`.
