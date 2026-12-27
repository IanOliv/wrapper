# Índice: Outras formas de login (issue #24)

Quebra da issue #24 em histórias. Decisões do usuário (2026-12-21), que valem sobre o texto da issue:

1. Escopo: OAuth social com GitHub e Google, mais OTP por email. Passkeys e magic link ficam fora. Senha continua como fallback.
2. Contas com o mesmo email só se ligam se o provedor confirmar o email como verificado.
3. Primeiro login recebe o perfil mínimo, sem aprovação de admin; o `/signup` por senha passa a usar a mesma rotina.
4. Sessão sai do `localStorage` e vai para cookie `HttpOnly; Secure; SameSite` emitido pelo worker `auth`. Isso exige host e API no mesmo site (domínio da #23), `credentials: 'include'`, CORS com origem explícita, mudança da prop `token` de `HostRemoteProps` e proteção contra CSRF.

## Histórias

### Fase 1: não depende do domínio

| ID       | Título                                              | Squad dona                        | Depende de                    | Arquivo                               |
| -------- | --------------------------------------------------- | --------------------------------- | ----------------------------- | ------------------------------------- |
| LOGIN-01 | Registrar métodos de login e política na bíblia     | 1 Produto                         | n/a                           | `login-01-registro-biblia.md`         |
| LOGIN-02 | Contrato e ADR das rotas novas de auth              | 4 Back-end                        | LOGIN-01                      | `login-02-contrato-auth.md`           |
| LOGIN-03 | Rotina única de conta com perfil mínimo (`/signup`) | 4 Back-end                        | LOGIN-01, 02                  | `login-03-provisionamento-perfil.md`  |
| LOGIN-04 | Tabela `user_identities` e contas sem senha         | 4 Back-end (+ 5 revisão)          | LOGIN-02, 03                  | `login-04-identidades-schema.md`      |
| LOGIN-05 | Login por OTP enviado por email                     | 4 Back-end (+ 5 revisão)          | LOGIN-02, 03, 04, 07, 08; P6  | `login-05-otp-email.md`               |
| LOGIN-06 | Rotas OAuth GitHub e Google com `state` e PKCE      | 4 Back-end (+ 5 revisão)          | LOGIN-02, 03, 04, 07, 08      | `login-06-oauth-rotas.md`             |
| LOGIN-07 | Rate limit nas rotas de auth e logs sem segredo     | 4 Back-end (critérios de 5)       | LOGIN-02                      | `login-07-rate-limit-logs.md`         |
| LOGIN-08 | Segredos de OAuth e email só no worker              | 5 Segurança                       | LOGIN-02                      | `login-08-segredos-worker.md`         |
| LOGIN-09 | Jornada e estados do login com OAuth e OTP          | 2 UX/UI & Motion                  | LOGIN-01, 02                  | `login-09-jornada-ux.md`              |
| LOGIN-10 | Telas e cliente de login com OAuth e OTP no host    | 3 Front-end                       | LOGIN-02, 09 (e2e real: 05, 06) | `login-10-telas-login.md`           |

### Fase 2: depende do domínio da #23

| ID       | Título                                                  | Squad dona               | Depende de                  | Arquivo                              |
| -------- | ------------------------------------------------------- | ------------------------ | --------------------------- | ------------------------------------ |
| LOGIN-11 | Domínio comum e apps OAuth de produção                  | 5 CI/CD & Segurança      | **#23**, domínio, LOGIN-06  | `login-11-dominio-oauth-prod.md`     |
| LOGIN-12 | Sessão em cookie HttpOnly, `/session`, `/logout`, refresh | 4 Back-end (+ 5 revisão) | LOGIN-11, 05, 06            | `login-12-cookie-sessao.md`          |
| LOGIN-13 | CORS explícito e cookie em todos os workers             | 4 Back-end               | LOGIN-11, 12                | `login-13-workers-cors-cookie.md`    |
| LOGIN-14 | Proteção contra CSRF                                    | 5 Segurança (impl. 4)    | LOGIN-12, 13                | `login-14-csrf.md`                   |
| LOGIN-15 | Host sem token em JavaScript                            | 3 Front-end              | LOGIN-12, 13                | `login-15-host-sessao-cookie.md`     |
| LOGIN-16 | Contrato dos remotes sem a prop `token`                 | 3 Front-end (integrador) | LOGIN-13, 15                | `login-16-contrato-remotes.md`       |
| LOGIN-17 | Testes de que o token não fica legível em JS            | 5 Segurança / QA         | LOGIN-12, 15, 16            | `login-17-testes-token-js.md`        |

Ordem sugerida: LOGIN-01 e LOGIN-02; depois 03, 04, 07 (limitador em `/login` e `/change-password`), 08 e 09 em paralelo; depois 05, 06 (que aplicam o limitador da 07) e 10. LOGIN-06 na fase 1 é escolha deste analista (P8): o pedido só pôs as redirect URIs de produção na fase 2. A fase 2 começa quando a #23 fixar o domínio: 11, depois 12 e 13, depois 14, 15 e 16, e por fim 17.

Dependências externas: issue #23 (domínio e migração para Cloudflare) para toda a fase 2; provedor de email com domínio remetente (P6) para o envio real do OTP em produção.

Dependência cruzada com a #22: as histórias GUI-04 e GUI-05 usam `HostRemoteProps.token` com `Bearer`. Se a fase 2 sair antes delas, o `ingredient-generative-ui` já nasce com `credentials: 'include'` (LOGIN-16). Os arquivos da #22 não foram alterados.

## Cobertura dos critérios da issue #24

| Critério da issue                                  | Histórias          |
| -------------------------------------------------- | ------------------ |
| Decisão registrada (ADR e bíblia)                  | LOGIN-01, 02       |
| Método novo ponta a ponta com o mesmo `LoginResponse` | LOGIN-05, 06, 10 |
| Senha sem regressão                                | LOGIN-04, 10, 15   |
| Primeiro login com perfil; `/signup` com perfil    | LOGIN-03           |
| Account linking sem duplicar usuário               | LOGIN-04, 06       |
| Segredos só no worker                              | LOGIN-08           |
| `state`/PKCE; uso único e expiração                | LOGIN-05, 06       |
| Rate limit e `auth_logs` sem segredo               | LOGIN-07           |
| Redirect URIs por ambiente, sem wildcard           | LOGIN-11           |
| Telas no DS, a11y e reduced motion                 | LOGIN-09, 10       |
| Contrato em `docs/contracts/` e tipos              | LOGIN-02, 10       |
| Build, pre-commit e e2e                            | LOGIN-10, 15, 17   |

## Decisões do usuário

- 2026-12-21 (P1): o perfil mínimo do primeiro login é `profile-user` (o `profile-guest` não tem `api:access`).
- 2026-12-21 (P5): ao ligar OAuth ou OTP a uma conta de senha com email não verificado, a senha é invalidada e o email passa a verificado.
- 2026-12-21 (P5): login por usuário e senha fica só para teste local; em produção a entrada é OAuth (GitHub, Google) ou OTP.
- 2026-12-21 (P8): OAuth ponta a ponta já na fase 1, com a sessão entregue por código de uso único no fragmento da URL; o cookie vem na fase 2.
- 2026-12-21 (P11a/P11b): no navegador, `Bearer` e a prop `token` continuam aceitos num período de transição com data de corte no ADR; fora do navegador, `Bearer` continua sem prazo.

- 2026-12-21: sub-issues criadas e ligadas à #24: LOGIN-01 #35, LOGIN-02 #36, LOGIN-03 #37, LOGIN-04 #38, LOGIN-05 #39, LOGIN-06 #40, LOGIN-07 #41, LOGIN-08 #42, LOGIN-09 #43, LOGIN-10 #44, LOGIN-11 #45, LOGIN-12 #46, LOGIN-13 #47, LOGIN-14 #48, LOGIN-15 #49, LOGIN-16 #50, LOGIN-17 #51.

## Perguntas em aberto (dependem do usuário)

- ~~**P1**~~ (respondida, ver Decisões) (LOGIN-01, 03): qual é o "perfil mínimo"? `profile-guest` tem só `auth:login` e `rag:query`, sem `api:access`, e o `GET /profile` do worker `api` exige `api:access` (a tela Profile daria 403). `profile-user` tem `api:access`, `user:read`, `rag:query`, `graph:read`, `auth:login` e `auth:logout`. Recomendação: `profile-user`.
- **P2** (LOGIN-04): `users.password_hash` é `NOT NULL`. Tornar nulo exige recriar `users` no D1, com risco de apagar `user_profiles` em cascata (`ON DELETE CASCADE`); não foi verificado se o D1 permite evitar isso. A alternativa é um marcador "sem senha" que `verifyPassword` sempre rejeita, sem mexer na tabela. Recomendação: marcador, por ser a menor mudança sem risco de perda de dados; a coluna nula pode vir depois.
- **P3** (LOGIN-04): `users.username` é `NOT NULL UNIQUE`. Regra para contas novas por OAuth/OTP: login do GitHub, parte local do email, ou id aleatório, com sufixo em colisão?
- **P4** (LOGIN-01, 04, 06): provedor sem email verificado e email já existente: recusar com mensagem "entre com o método que você já usa" (recomendado) ou criar conta sem email?
- ~~**P5**~~ (respondida, ver Decisões) (LOGIN-04, 05, 06, segurança): o `/signup` não verifica email. Alguém pode criar conta por senha com o email de outra pessoa; quando a dona entrar pelo Google, GitHub ou OTP, cai na conta do atacante, e a senha dele continua valendo (pré-sequestro). Opções: não ligar automaticamente a contas criadas por senha sem email verificado; ligar e invalidar a senha existente; ou exigir confirmação antes de ligar. Precisa de decisão.
- **P6** (LOGIN-05, 08, 11): provedor de email (Cloudflare Email Sending ou outro) e domínio remetente com SPF/DKIM. Disponibilidade e limites não verificados.
- **P7** (LOGIN-05): OTP para email sem conta cria a conta (recomendado, coerente com a decisão 3) ou recusa?
- ~~**P8**~~ (respondida, ver Decisões) (LOGIN-06, 10): OAuth ponta a ponta já na fase 1, entregando a sessão por código de uso único no fragmento (recomendado), ou só na fase 2, direto com cookie?
- **P9** (LOGIN-11): como o dev local e o e2e rodam na fase 2, já que `localhost` contra o domínio é cross-site para o cookie?
- **P10** (LOGIN-12, 14): `SameSite=Lax` (recomendado, sobrevive ao retorno do OAuth) ou `Strict`?
- ~~**P11a**~~ (respondida, ver Decisões) (LOGIN-12, 13, 16): no navegador, haverá período de transição em que `Bearer` e a prop `token` continuam aceitos? Recomendação: sim, com data de corte no ADR.
- ~~**P11b**~~ (respondida, ver Decisões) (LOGIN-12, 13): `Bearer` continua para clientes fora do navegador (`requests/call.http`, perfil `profile-api-user`)? A issue só decidiu tirar o token do `localStorage`. Recomendação: sim, sem data de corte.
- **P12** (LOGIN-13): todos os workers leem o cookie (recomendado) ou o host faz proxy?

Conflitos com a bíblia: nenhum. A bíblia não fala de autenticação; há só pendência de registro, que é a LOGIN-01.

Achados do `wrapper-api` fora do escopo literal da issue, já incluídos nas histórias:

- `/signup` com email repetido devolve `500` (LOGIN-03).
- `/refresh` emite token sem `permissions` e `profiles`, e o host nunca chama `refreshSession` (LOGIN-12, 15).

## Issues prontas para criar

Cada corpo é autocontido. Os links para os arquivos só funcionam depois do push.

### LOGIN-01

**Título:** `docs(product): register login methods and account policy in the bible`

**Corpo:**

```markdown
Parte da #24. História: `docs/produto/historias/login-01-registro-biblia.md`.

Squad dona: Produto (`produto-curador-biblia`). Fase 1. Depende de: nenhuma.

Como squad Produto, quero os métodos de login e a política de contas registrados na bíblia, para que as outras squads trabalhem sobre a mesma fonte da verdade.

Critérios de aceite
- [ ] Seção "Autenticação e contas" em `docs/biblia.md`: senha, OAuth GitHub, OAuth Google e OTP por email; passkeys e magic link fora.
- [ ] Política de linking: só por email verificado pelo provedor; demais casos conforme P4.
- [ ] Perfil do primeiro login nomeado (P1), sem aprovação de admin, inclusive no `/signup`.
- [ ] Sessão em cookie `HttpOnly; Secure; SameSite`, com a dependência da #23.
- [ ] "Fora de escopo" com passkeys e magic link; linha no histórico citando a #24.

Em aberto: P1 (perfil mínimo) e P4 (linking sem email verificado).
```

### LOGIN-02

**Título:** `docs(api): define OTP and OAuth auth routes contract and ADR`

**Corpo:**

```markdown
Parte da #24. História: `docs/produto/historias/login-02-contrato-auth.md`.

Squad dona: Back-end (`be-dono-contratos`). Repos: `wrapper-api` e `wrapper` (`docs/contracts/`). Fase 1. Depende de: LOGIN-01.

Como squad Front-end, quero o contrato das rotas novas de auth antes da implementação, para construir as telas sem adivinhar formatos.

Critérios de aceite
- [ ] `docs/openapi.yaml` com as rotas de OTP (pedido, verificação) e OAuth (start, callback, exchange).
- [ ] Todo login devolve o mesmo `LoginResponse` de hoje.
- [ ] Erros `{ "error": ... }` com 400, 401, 409 (se P4 usar) e 429 com `Retry-After`.
- [ ] Nenhum token em query string.
- [ ] ADR novo (após o 0029): métodos, ordem, `user_identities`, linking, perfil, OTP (TTL, tentativas), `state`/PKCE e plano de cookie.
- [ ] `wrapper/docs/contracts/auth.md` resumindo e apontando para o OpenAPI e o ADR.
```

### LOGIN-03

**Título:** `fix(auth): assign default profile on signup through a shared account provisioning routine`

**Corpo:**

```markdown
Parte da #24. História: `docs/produto/historias/login-03-provisionamento-perfil.md`.

Squad dona: Back-end (`be-integracoes-perf`), repo `wrapper-api`. Fase 1. Depende de: LOGIN-01, LOGIN-02.

Hoje o `/signup` não insere `user_profiles` (conta sem permissão) e email repetido vira 500.

Como pessoa que entra pela primeira vez, quero receber o perfil mínimo na hora, para usar o produto sem aprovação de admin.

Critérios de aceite
- [ ] `/signup` válido cria uma linha em `user_profiles` com o perfil mínimo; o `/login` seguinte devolve as permissões.
- [ ] Email repetido devolve 400/409 legível, não 500.
- [ ] Usuário e perfil gravados juntos ou nenhum (`DB.batch`).
- [ ] OTP e OAuth usam a mesma função.
- [ ] Migration de backfill para contas sem perfil.
- [ ] Testes: signup com perfil, email duplicado, backfill.

Em aberto: P1, qual é o perfil mínimo (`profile-user` recomendado; `profile-guest` não tem `api:access`).
```

### LOGIN-04

**Título:** `feat(auth): add user_identities table and support password-less accounts`

**Corpo:**

```markdown
Parte da #24. História: `docs/produto/historias/login-04-identidades-schema.md`.

Squad dona: Back-end (`be-dono-contratos`), revisão de Segurança. Repo `wrapper-api`. Fase 1. Depende de: LOGIN-02, LOGIN-03.

Atenção: `users.password_hash` e `users.username` são `NOT NULL`. Recriar `users` no D1 pode apagar `user_profiles` em cascata.

Como pessoa que entra por GitHub, Google ou OTP, quero ter conta sem senha nem username, sem duplicar conta pelo mesmo email.

Critérios de aceite
- [ ] Tabela `user_identities` (`user_id`, `provider`, `provider_user_id`, `email`, `email_verified`, `created_at`, `UNIQUE(provider, provider_user_id)`).
- [ ] `/login` em conta sem senha: 401 "Invalid credentials", sem 500.
- [ ] `/change-password` em conta sem senha segue o contrato, sem 500.
- [ ] Username gerado único (regra P3), com 3+ caracteres.
- [ ] Email verificado igual a conta existente: só nova identidade, sem usuário novo.
- [ ] Email não verificado igual a conta existente: sem vínculo e sem duplicar (P4).
- [ ] Migration testada em cópia do D1: contagens de `users`, `user_profiles` e `auth_logs` iguais antes e depois.

Em aberto: P2 (coluna nula ou marcador sem senha), P3 (username), P4 e P5 (linking e pré-sequestro).
```

### LOGIN-05

**Título:** `feat(auth): add email OTP login with hashed codes, TTL and attempt limit`

**Corpo:**

```markdown
Parte da #24. História: `docs/produto/historias/login-05-otp-email.md`.

Squad dona: Back-end (`be-integracoes-perf`), revisão de Segurança. Repo `wrapper-api`. Fase 1. Depende de: LOGIN-02, 03, 04, 07, 08; provedor de email (P6).

Como pessoa sem senha, quero receber um código no email e digitá-lo na tela, para entrar sem depender de terceiro.

Critérios de aceite
- [ ] Pedido responde igual para email com e sem conta.
- [ ] Código de 6 dígitos de fonte criptográfica; banco guarda só hash, `expires_at`, `attempts`, `used_at`.
- [ ] Expirado (TTL do ADR) ou reusado: 401.
- [ ] Limite de tentativas invalida o código; novo pedido invalida o anterior.
- [ ] Código certo devolve `LoginResponse`; sem conta, cria pela rotina de LOGIN-03 com identidade `email_otp`.
- [ ] Chave do provedor de email só como secret do worker.
- [ ] `auth_logs` com `otp_request`/`otp_verify`, sem código nem hash.
- [ ] Rotas de OTP usam o limitador de LOGIN-07 por IP e por email.
- [ ] Entrada por OTP em conta criada por senha segue a política de P5.
- [ ] Testes com dublê de email: TTL, reuso, tentativas, invalidação, resposta igual.

Em aberto: P5 (pré-sequestro), P6 (provedor e domínio remetente), P7 (OTP cria conta?).
```

### LOGIN-06

**Título:** `feat(auth): add GitHub and Google OAuth login with state, PKCE and one-time exchange code`

**Corpo:**

```markdown
Parte da #24. História: `docs/produto/historias/login-06-oauth-rotas.md`.

Squad dona: Back-end (`be-integracoes-perf`), revisão de Segurança. Repo `wrapper-api`. Fase 1, com apps OAuth de dev (produção em LOGIN-11). Depende de: LOGIN-02, 03, 04, 07, 08.

Como pessoa com conta no GitHub ou Google, quero entrar com um clique, para não criar outra senha.

Critérios de aceite
- [ ] `/oauth/:provider/start` gera `state` e `code_verifier` com TTL e redireciona com `code_challenge` S256; provedor desconhecido: 400.
- [ ] Callback recusa `state` ausente, errado, expirado ou reusado, sem emitir token.
- [ ] Troca do `code` usa o `code_verifier` e o `client_secret` do secret do worker.
- [ ] Email verificado: Google `email_verified: true`; GitHub `/user/emails` com `verified` e `primary`.
- [ ] Conta encontrada ou criada pelas regras de LOGIN-03 e LOGIN-04.
- [ ] Redirect ao host só para allowlist exata por ambiente; código de uso único no fragmento, nunca o token.
- [ ] `POST /oauth/exchange` devolve `LoginResponse`; código expira em 60 s e não pode ser reusado.
- [ ] `/oauth/:provider/start` e `/oauth/exchange` usam o limitador de LOGIN-07.
- [ ] `auth_logs` sem `code`, `state`, token ou segredo; testes com provedor simulado.

Em aberto: P5 (pré-sequestro), P8 (OAuth já na fase 1 com código de troca, ou só na fase 2).
```

### LOGIN-07

**Título:** `feat(auth): rate limit login, OTP, OAuth and change-password routes`

**Corpo:**

```markdown
Parte da #24. História: `docs/produto/historias/login-07-rate-limit-logs.md`.

Squad dona: Back-end (`be-integracoes-perf`), critérios de Segurança. Repo `wrapper-api`. Fase 1. Depende de: LOGIN-02.

Como responsável pela segurança, quero limitar tentativas por IP e por conta, para tornar inviável a força bruta de senha e de OTP.

Critérios de aceite
- [ ] Limitador reutilizável (por IP e por conta) no worker `auth`, aplicado depois por LOGIN-05 e LOGIN-06.
- [ ] 429 com `Retry-After` por IP em `/login` e `/change-password`.
- [ ] 429 por username no `/login`, mesmo trocando de IP.
- [ ] Corpo do 429 igual para conta existente e inexistente.
- [ ] `auth_logs` com `rate_limited`, sem senha, código, token ou segredo.
- [ ] Busca em `auth_logs` e no `console` do worker não acha segredos.
- [ ] Testes de bloqueio e de volta ao normal.

Mecanismo (binding de Rate Limiting, KV ou D1) decidido pelo Back-end no ADR.
```

### LOGIN-08

**Título:** `chore(security): keep OAuth and email secrets in worker secrets only`

**Corpo:**

```markdown
Parte da #24. História: `docs/produto/historias/login-08-segredos-worker.md`.

Squad dona: CI/CD, Segurança & Auditoria (`sec-auditor`, `ops-pipeline`). Repos `wrapper-api` e `wrapper`. Fase 1. Depende de: LOGIN-02.

Como responsável pela segurança, quero os segredos de OAuth e email só como secrets do worker, para que nenhum chegue ao navegador nem ao repositório.

Critérios de aceite
- [ ] `client_secret` GitHub/Google, chave de email e `JWT_SECRET` só como secrets do worker, por ambiente.
- [ ] Nenhum valor em arquivo versionado, `wrangler.toml`, `.tf` ou `.tfvars`.
- [ ] Busca em `apps/host/dist` depois do build não acha nomes nem valores de teste.
- [ ] Nenhuma `VITE_*` nova com segredo; `client_id` não vai ao front.
- [ ] Secret ausente: 500 genérico, sem nome nem valor.
- [ ] Rotação documentada no ADR.
```

### LOGIN-09

**Título:** `docs(design): specify login journey and states for OAuth and email OTP`

**Corpo:**

```markdown
Parte da #24. História: `docs/produto/historias/login-09-jornada-ux.md`.

Squad dona: UX/UI & Motion. Fase 1. Depende de: LOGIN-01, LOGIN-02.

Como squad Front-end, quero a jornada e os estados especificados, para implementar as telas sem decidir design no código.

Critérios de aceite
- [ ] `docs/design/login.md` com a hierarquia: GitHub, Google, código por email e senha como fallback.
- [ ] OTP: enviando, enviado (mensagem igual com ou sem conta), errado, expirado, limite, 429 com espera, reenviar com contagem.
- [ ] OAuth: redirecionando, voltando, cancelado, `state` inválido, email não verificado, conflito de conta.
- [ ] Troca de senha para conta sem senha.
- [ ] Desktop (≥ 768px) e mobile (< 768px) no `AuthLayout`.
- [ ] a11y: `label`, `inputmode="numeric"`, `autocomplete="one-time-code"`, `role="alert"`, foco e teclado.
- [ ] Motion com tokens; corte seco em `prefers-reduced-motion`.
- [ ] Origem e cor dos ícones dos provedores nos dois temas.
```

### LOGIN-10

**Título:** `feat(auth): add GitHub, Google and email OTP sign-in to the login screen`

**Corpo:**

```markdown
Parte da #24. História: `docs/produto/historias/login-10-telas-login.md`.

Squad dona: Front-end (`fe-dev-shell`). Fase 1. Depende de: LOGIN-02, LOGIN-09 (e2e real com LOGIN-05 e LOGIN-06 em dev).

Como pessoa que quer entrar, quero escolher entre GitHub, Google, código por email ou senha, para usar o método que eu preferir.

Critérios de aceite
- [ ] `/Login` conforme LOGIN-09; senha sem regressão.
- [ ] Botões OAuth levam a `<VITE_AUTH_API_URL>/oauth/<provider>/start`; nenhum `client_id` ou segredo no bundle.
- [ ] Retorno com `#code=`: uma chamada a `/oauth/exchange`, fragmento apagado, sessão gravada, redirect por `safeFrom`.
- [ ] OTP grava a sessão igual ao login por senha.
- [ ] Estados de 400, 401, 409 e 429 (com `Retry-After`).
- [ ] Tipos e funções novos em `utils/auth`, sem duplicar `postJson`/`parseJson`.
- [ ] `npm run e2e` com rotas interceptadas: senha, OTP feliz, OTP errado, OAuth válido e reusado.
- [ ] `npm run build` e pre-commit passando.
```

### LOGIN-11

**Título:** `chore(infra): serve host and workers on a shared domain and register production OAuth apps`

**Corpo:**

```markdown
Parte da #24. História: `docs/produto/historias/login-11-dominio-oauth-prod.md`.

Squad dona: CI/CD, Segurança & Auditoria (`ops-pipeline`, `sec-auditor`). Fase 2. Depende de: #23 (domínio final), LOGIN-06.

`*.workers.dev` está na Public Suffix List: o cookie seria de terceiros e o Safari bloqueia.

Como responsável pela operação, quero host e workers num domínio comum e os apps OAuth com URIs exatas, para o cookie ser first-party e o OAuth funcionar em produção.

Critérios de aceite
- [ ] Host e todos os workers chamados pelo navegador em subdomínios do mesmo domínio, por ambiente.
- [ ] Um app OAuth por ambiente no GitHub e no Google, com redirect URIs exatas, sem wildcard.
- [ ] Allowlist de URLs do host no worker `auth` só com o domínio novo.
- [ ] `VITE_AUTH_API_URL` e `VITE_WRAPPER_API_URL` de produção nos subdomínios novos.
- [ ] Remetente do OTP no domínio, com SPF e DKIM.
- [ ] ADR em `docs/adr/` e linha no `CHANGELOG.md`.

Em aberto: P9 (dev local e e2e contra o cookie).
```

### LOGIN-12

**Título:** `feat(auth): issue HttpOnly session cookies and add /session and /logout`

**Corpo:**

```markdown
Parte da #24. História: `docs/produto/historias/login-12-cookie-sessao.md`.

Squad dona: Back-end, revisão de Segurança. Repo `wrapper-api`. Fase 2. Depende de: LOGIN-11, LOGIN-05, LOGIN-06.

Hoje o `/refresh` emite token sem `permissions`/`profiles` e não há `/logout` no servidor.

Como pessoa logada, quero a sessão num cookie que o JS não lê, que renove sozinha e termine quando eu saio.

Critérios de aceite
- [ ] Login (senha, OTP, exchange OAuth) manda `Set-Cookie` de access e refresh com `HttpOnly; Secure; SameSite`, `Domain` comum e `Max-Age`.
- [ ] Corpo sem `token` e `refresh_token` (mudança intencional do `LoginResponse` da fase 1).
- [ ] OpenAPI e `docs/contracts/auth.md` com `/session`, `/logout`, refresh por cookie e atributos dos cookies.
- [ ] `GET /session` devolve usuário, permissões, perfis e expiração; sem cookie, 401.
- [ ] `POST /refresh` por cookie relê permissões e perfis do banco.
- [ ] `POST /logout` apaga os cookies e registra em `auth_logs`.
- [ ] ADR define `Bearer` no navegador (P11a) e fora dele (P11b).
- [ ] Testes de atributos, corpo sem token, `/session`, refresh e logout.

Em aberto: P10 (`Lax` ou `Strict`), P11a e P11b (transição do `Bearer`).
```

### LOGIN-13

**Título:** `feat(api): explicit CORS origins with credentials and cookie auth in all workers`

**Corpo:**

```markdown
Parte da #24. História: `docs/produto/historias/login-13-workers-cors-cookie.md`.

Squad dona: Back-end (`be-integracoes-perf`). Repo `wrapper-api` (workers `auth`, `api`, `ai`, `graph`, `graphrag`, `huggingface`, `rag`). Fase 2. Depende de: LOGIN-11, LOGIN-12.

Hoje vários workers mandam `Access-Control-Allow-Origin: *` e todos leem só `Authorization: Bearer`.

Como host e remotes, quero chamar qualquer worker com o cookie, para que a migração não quebre perfil, ingredients e chat.

Critérios de aceite
- [ ] CORS ecoa só origens da allowlist, com `Allow-Credentials: true` e `Vary: Origin`; origem fora da lista sem esses headers.
- [ ] Cookie válido autentica igual a `Bearer`, com as mesmas permissões.
- [ ] `Bearer` aceito ou cortado conforme o ADR (P11a, P11b), igual em todos os workers.
- [ ] Leitura do cookie em `lib/auth.mjs` de cada worker, sem duplicar por rota.
- [ ] Testes por worker: origem permitida e negada, cookie válido e ausente, preflight.

Em aberto: P12 (cookie em todos os workers ou proxy no host).
```

### LOGIN-14

**Título:** `feat(security): enforce Origin check against CSRF on state-changing routes`

**Corpo:**

```markdown
Parte da #24. História: `docs/produto/historias/login-14-csrf.md`.

Squad dona: Segurança (`sec-auditor`), implementação pelo Back-end. Repo `wrapper-api`. Fase 2. Depende de: LOGIN-12, LOGIN-13.

Como pessoa logada, quero que outro site não aja em meu nome com meu cookie.

Critérios de aceite
- [ ] `POST`/`PUT`/`PATCH`/`DELETE` com cookie e `Origin` ausente ou fora da allowlist: 403, sem mudança no banco.
- [ ] Origem permitida segue normal.
- [ ] `/login`, `/otp/*` e `/oauth/exchange` também checam `Origin` (login CSRF).
- [ ] Callback OAuth protegido pelo `state`.
- [ ] Nenhuma rota `GET` muda estado.
- [ ] Testes em `/change-password`, `/logout` e uma rota de ingredient.

Em aberto: P10 (`SameSite=Lax` ou `Strict`).
```

### LOGIN-15

**Título:** `refactor(session): drop token from host JS and use cookie-based session`

**Corpo:**

```markdown
Parte da #24. História: `docs/produto/historias/login-15-host-sessao-cookie.md`.

Squad dona: Front-end (`fe-dev-shell`). Fase 2. Depende de: LOGIN-12, LOGIN-13.

O host usa `session.token` como "logado" em `store/session`, `components/User/{Login,ChangePassword,Profile}`, `DynamicModule`, `CommandPalette/useItems`, `Header/AccountMenu`, `Navigation/MoreSheet`, `store/ingredients` e `utils/auth/api.ts`.

Como pessoa logada, quero o Wrapper funcionando igual depois que o token sai do navegador.

Critérios de aceite
- [ ] Chamadas com `credentials: 'include'`, sem `Authorization`.
- [ ] Store sem `token`/`refreshToken`; `localStorage` sem token.
- [ ] Ao carregar, `GET /session` define logado ou deslogado, sem erro na tela.
- [ ] "Logado" vem do store (ex.: `session.user`) em todos os pontos listados.
- [ ] Refresh antes de expirar; falha leva a `/Login` com `from`.
- [ ] "Sair" chama `/logout` e limpa o store.
- [ ] Token antigo em `wrapper-session` é apagado.
- [ ] `utils/auth/types.ts` sem `token`/`refresh_token` e com o tipo de `/session`.
- [ ] e2e: login, recarregar logado, refresh, logout; build e pre-commit passando.
```

### LOGIN-16

**Título:** `refactor(remotes): remove token prop from HostRemoteProps in favor of cookie credentials`

**Corpo:**

```markdown
Parte da #24. História: `docs/produto/historias/login-16-contrato-remotes.md`.

Squad dona: Front-end (`fe-integrador-remotes`). Repos `wrapper`, `ingredient-feature-flag` (usa `token` com `Bearer`, verificado), `ingredient-chat` (não clonado, a confirmar) e `ingredient-arfiti` (só declara o tipo). Fase 2. Depende de: LOGIN-13, LOGIN-15.

Afeta também GUI-04 e GUI-05 (#22), que planejam usar `token`.

Como autor de remote, quero um contrato claro de como chamar a API sem token, para que os remotes continuem funcionando.

Critérios de aceite
- [ ] `HostRemoteProps` sem `token` (ou obsoleto até a data do ADR, P11a), com a regra `credentials: 'include'` no comentário.
- [ ] `DynamicModule` não passa token.
- [ ] Chat lista sessões e envia mensagens só com cookie.
- [ ] Cada remote que lia `token` atualizado e publicado antes da remoção.
- [ ] Remote não atualizado não dá tela branca na transição.
- [ ] Lista dos remotes afetados, com repo.
- [ ] Template `ingredient` da skill `criar-ingredient` sem `token` (cópia local já não declara; conferir a branch usada).
```

### LOGIN-17

**Título:** `test(security): prove session token is never readable from JavaScript`

**Corpo:**

```markdown
Parte da #24. História: `docs/produto/historias/login-17-testes-token-js.md`.

Squad dona: CI/CD, Segurança & Auditoria (`sec-auditor`, `qa-e2e`). Repo `wrapper` (Playwright). Fase 2. Depende de: LOGIN-12, LOGIN-15, LOGIN-16.

Como responsável pela segurança, quero provar que o token nunca fica acessível ao JS da página.

Critérios de aceite
- [ ] `document.cookie` sem os cookies de sessão.
- [ ] `localStorage` e `sessionStorage` sem JWT.
- [ ] Respostas de login, OTP, exchange, `/session` e `/refresh` sem JWT no corpo.
- [ ] Cookies de sessão com `httpOnly`, `secure` e o `sameSite` decidido.
- [ ] Props de remote sem JWT.
- [ ] `npm run e2e` passando; registrar onde roda enquanto não há CI.
```
