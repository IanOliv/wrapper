# LOGIN-13: CORS com origem explícita e leitura do cookie em todos os workers

- **Origem:** issue #24
- **Fase:** 2
- **Squad dona:** 4 Back-end & APIs (`be-integracoes-perf`)
- **Repo:** `wrapper-api` (workers `auth`, `api`, `ai`, `graph`, `graphrag`, `huggingface`, `rag`)
- **Depende de:** LOGIN-11, LOGIN-12

## Contexto

Verificado no `wrapper-api`:

- `auth`, `api`, `ai` e `huggingface` mandam `Access-Control-Allow-Origin: *` (`src/lib/response.mjs` de cada um). O CORS de `graph`, `graphrag` e `rag` não foi conferido;
- todos os workers leem só `Authorization: Bearer` (`src/lib/auth.mjs` de cada um), e `requirePermission` confere a permissão no payload do JWT, sem consultar o banco.

Requisição com `credentials: 'include'` falha com `*` no CORS. Sem ler o cookie, os workers recusam o host depois que o token sai do JS.

## História

Como host e remotes, quero chamar qualquer worker com o cookie de sessão, para que a migração do token para cookie não quebre o perfil, os ingredients e o chat.

## Critérios de aceite

1. Dado cada worker chamado pelo navegador, quando responde (incluindo `OPTIONS`), então `Access-Control-Allow-Origin` ecoa só origens de uma allowlist exata por ambiente, com `Access-Control-Allow-Credentials: true` e `Vary: Origin`. Origem fora da lista não recebe esses headers.
2. Dado cada worker, quando recebe o cookie de access válido, então autentica igual a um `Bearer` válido e aplica as mesmas permissões.
3. Dado a regra de LOGIN-12 (P11a e P11b), quando aplicada, então `Bearer` segue aceito ou é cortado conforme o ADR, igual em todos os workers.
4. Dado a verificação do JWT, quando lida, então existe uma vez por worker em `lib/auth.mjs`, sem duplicar lógica de leitura de cookie em cada rota.
5. Dado os testes do `wrapper-api`, quando rodam, então cobrem por worker: origem permitida, origem negada, cookie válido, cookie ausente (401) e preflight.

## Dados e permissões

Sem dado novo. A allowlist de origens é variável do worker por ambiente.

## Fora de escopo

- Proxy de API pelo host (alternativa descartada se P12 confirmar a recomendação).

## Perguntas em aberto

- P12 (índice): todos os workers leem o cookie (recomendado) ou o host faz proxy?

## Referências

- `wrapper-api/terraform/workers/*/src/lib/response.mjs`, `auth.mjs`
