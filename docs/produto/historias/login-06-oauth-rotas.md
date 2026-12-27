# LOGIN-06: Rotas OAuth GitHub e Google com `state` e PKCE

- **Origem:** issue #24
- **Fase:** 1 (com apps OAuth de desenvolvimento; as redirect URIs de produção ficam em LOGIN-11)
- **Squad dona:** 4 Back-end & APIs (`be-integracoes-perf`), revisão de 5 Segurança (`sec-auditor`)
- **Repo:** `wrapper-api` (worker `auth`)
- **Depende de:** LOGIN-02, LOGIN-03, LOGIN-04, LOGIN-07 (limitador), LOGIN-08

## Contexto

O worker `auth` continua sendo o único emissor de JWT. O fluxo OAuth começa e termina no worker. Na fase 1 a sessão ainda vai para o `localStorage`, então o callback precisa entregar o login ao host sem pôr token na URL. A proposta é um código de uso único, curto, trocado por `POST`. Na fase 2 (LOGIN-12) essa mesma troca passa a responder com `Set-Cookie`.

## História

Como pessoa que já tem conta no GitHub ou no Google, quero entrar com um clique, para não criar nem lembrar outra senha.

## Critérios de aceite

1. Dado `GET /oauth/:provider/start` com `provider` em `github` ou `google`, quando chamado, então o worker gera `state` e `code_verifier` aleatórios, guarda os dois com TTL curto e redireciona ao provedor com `state` e `code_challenge` (S256). Provedor fora da lista devolve `400`.
2. Dado o callback, quando o `state` falta, não confere, expirou ou já foi usado, então o login é recusado, o host recebe o erro (LOGIN-09) e nenhum token é emitido.
3. Dado o callback válido, quando o worker troca o `code` com o provedor, então ele usa o `code_verifier` guardado e o `client_secret` lido só de secret do worker.
4. Dado o Google, quando a identidade chega, então o email só conta como verificado se `email_verified` for `true`. Dado o GitHub, então o email só conta como verificado se vier de `/user/emails` com `verified: true` e `primary: true`.
5. Dado o perfil do provedor, quando processado, então a conta é encontrada ou criada pelas regras de LOGIN-04 e LOGIN-03.
6. Dado o login aceito, quando o callback termina, então o worker redireciona para uma URL do host vinda de allowlist exata por ambiente (sem wildcard e sem parâmetro livre de redirect). O código de uso único vai no fragmento (`#code=`), nunca o token.
7. Dado o código de uso único, quando o host chama `POST /oauth/exchange`, então recebe o `LoginResponse`. O código expira em até 60 s e uma segunda troca devolve `401`.
8. Dado `auth_logs`, quando lido, então há `oauth_start`, `oauth_callback` e `oauth_exchange` com provedor e status, sem `code`, `state`, token ou segredo.
9. Dado `/oauth/:provider/start` e `/oauth/exchange`, quando chamados em excesso, então usam o limitador de LOGIN-07.
10. Dado os testes do `wrapper-api`, quando rodam com o provedor simulado, então cobrem `state` inválido, `state` reusado, email não verificado, conta nova, conta existente ligada e código de troca reusado.

## Dados e permissões

- `state`/`code_verifier`: KV com TTL ou cookie assinado no domínio do worker. Decisão do Back-end, registrada no ADR.
- Secrets novos: `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (nomes sugeridos), ver LOGIN-08.
- Allowlist de URLs do host por ambiente: variável do worker, não do front.

## Fora de escopo

- Outros provedores (Microsoft, Apple).
- Registro dos apps com o domínio de produção (LOGIN-11).

## Perguntas em aberto

- P8 (índice): OAuth ponta a ponta já na fase 1 com o código de troca (recomendado) ou só na fase 2, direto com cookie?

## Referências

- `wrapper-api/terraform/workers/auth/src/index.mjs`
- RFC 7636 (PKCE)
