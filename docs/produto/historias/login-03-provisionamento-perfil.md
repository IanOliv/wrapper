# LOGIN-03: Rotina única de criação de conta com perfil mínimo (corrige o `/signup`)

- **Origem:** issue #24
- **Fase:** 1
- **Squad dona:** 4 Back-end & APIs (`be-integracoes-perf`)
- **Repo:** `wrapper-api` (worker `auth`)
- **Depende de:** LOGIN-01 (nome do perfil), LOGIN-02

## Contexto

Verificado no código (`workers/auth/src/index.mjs`, `handleSignup`; `lib/db.mjs`, `createUser`):

- o `/signup` cria a linha em `users` e não insere nada em `user_profiles`. A conta nova entra sem nenhuma permissão;
- o `/signup` só checa username repetido. Email repetido bate no `UNIQUE` de `users.email` e vira `500 "Failed to create user"`;
- o `/signup` não verifica o email.

OTP e OAuth vão criar contas também. A issue pede uma rotina só para todos os caminhos.

## História

Como pessoa que entra pela primeira vez (por senha, OTP ou OAuth), quero receber o perfil mínimo na hora, para usar o produto sem esperar aprovação de admin.

## Critérios de aceite

1. Dado um `/signup` válido, quando concluído, então o usuário tem exatamente uma linha em `user_profiles` com o perfil mínimo (P1 do índice), e o `/login` seguinte devolve as `permissions` desse perfil.
2. Dado um `/signup` com email já usado, quando enviado, então a resposta é `400` ou `409` com mensagem legível, não `500`.
3. Dado a criação de usuário e de `user_profiles`, quando uma das duas falha, então nenhuma das duas fica gravada (`DB.batch` ou equivalente).
4. Dado o worker, quando lido, então OTP (LOGIN-05) e OAuth (LOGIN-06) chamam a mesma função de criação de conta, sem cópia.
5. Dado contas antigas sem perfil, quando a migration roda, então todas recebem o perfil mínimo (backfill), sem tocar em quem já tem perfil.
6. Dado os testes do `wrapper-api`, quando rodam, então cobrem signup com perfil, email duplicado e o backfill.

## Dados e permissões

- Tabelas: `users`, `user_profiles`, `profiles`.
- Perfil: P1 do índice. `profile-guest` não tem `api:access`, que o `GET /profile` do worker `api` exige; com ele, a tela Profile daria 403.

## Fora de escopo

- Verificação de email no `/signup` (ver P5 do índice, sobre linking).
- Aprovação de contas por admin.

## Perguntas em aberto

- P1 (índice): qual é o perfil mínimo.

## Referências

- `wrapper-api/terraform/migrations/0005_seed_roles_and_permissions.sql`
- `wrapper-api/terraform/workers/api/src/index.mjs` (`api:access` no `/profile`)
