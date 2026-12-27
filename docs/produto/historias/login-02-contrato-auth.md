# LOGIN-02: Contrato e ADR das rotas novas de auth

- **Origem:** issue #24
- **Fase:** 1
- **Squad dona:** 4 Back-end & APIs (`be-dono-contratos`)
- **Repo:** `wrapper-api` (`docs/openapi.yaml`, `docs/decisions/`); espelho em `wrapper/docs/contracts/auth.md` (a pasta ainda não existe)
- **Depende de:** LOGIN-01

## Contexto

O worker `auth` expõe hoje `POST /login`, `/signup`, `/verify`, `/refresh`, `/change-password` e `GET /stats`. As rotas de OTP e OAuth não existem. O Front-end só deve começar as telas (LOGIN-10) com o contrato fechado, como manda o handoff do `AGENTS.md`.

## História

Como squad Front-end, quero o contrato das rotas novas de auth publicado antes da implementação, para construir as telas e o cliente sem adivinhar formatos.

## Critérios de aceite

1. Dado o `docs/openapi.yaml` do `wrapper-api`, quando lido, então ele descreve as rotas de OTP (pedido e verificação) e de OAuth (início, callback e troca do código de uso único), com corpo, respostas e códigos de erro.
2. Dado o contrato, quando lido, então todo login bem-sucedido (senha, OTP, OAuth) devolve o mesmo `LoginResponse` de hoje (`token`, `refresh_token`, `token_type`, `expires_in`, `user`, `permissions`, `profiles`).
3. Dado o contrato, quando lido, então os erros têm o formato atual `{ "error": "<mensagem>" }` e listam pelo menos: 400 (entrada inválida), 401 (credencial ou código inválido), 409 (conflito de linking, se a política de P4 o usar) e 429 (rate limit, com `Retry-After`).
4. Dado o contrato, quando lido, então nenhuma rota recebe nem devolve token de sessão em query string.
5. Dado o `wrapper-api`, quando lido, então há um ADR novo (número seguinte ao 0029) com: métodos escolhidos, ordem de entrega, tabela `user_identities`, política de linking, perfil do primeiro login, TTL e limites do OTP, `state`/PKCE e o plano de migração para cookie (fase 2).
6. Dado o `wrapper`, quando lido, então `docs/contracts/auth.md` resume as rotas e aponta para o `openapi.yaml` e o ADR.

## Dados e permissões

- Rotas públicas (sem JWT): pedido de OTP, verificação de OTP, início e callback OAuth, troca do código.
- Nenhuma permissão nova. O perfil mínimo atribuído no primeiro login vem de LOGIN-03.

## Fora de escopo

- Rotas de cookie, `/session` e `/logout` (LOGIN-12).
- Implementação das rotas (LOGIN-03 a LOGIN-07).

## Perguntas em aberto

- Nomes das rotas: sugestão `POST /otp/request`, `POST /otp/verify`, `GET /oauth/:provider/start`, `GET /oauth/:provider/callback`, `POST /oauth/exchange`. Decisão do Back-end.

## Referências

- `wrapper-api/terraform/workers/auth/src/index.mjs`
- `wrapper-api/docs/decisions/0007`, `0027`
- `apps/host/src/utils/auth/types.ts`
