# LOGIN-04: Tabela `user_identities` e contas sem senha

- **Origem:** issue #24
- **Fase:** 1
- **Squad dona:** 4 Back-end & APIs (`be-dono-contratos`), revisão de 5 Segurança (`sec-auditor`) por envolver migration em `users`
- **Repo:** `wrapper-api` (`terraform/migrations/`, worker `auth`)
- **Depende de:** LOGIN-02, LOGIN-03

## Contexto

Verificado no schema (`migrations/0001_create_users.sql` e `workers/auth/schema.sql`):

- `users.password_hash` é `TEXT NOT NULL`. Conta criada só por OAuth ou OTP não tem senha;
- `users.username` é `TEXT NOT NULL UNIQUE`. OAuth e OTP não pedem username;
- `user_profiles` e `auth_logs` têm FK para `users(id)`; `user_profiles` usa `ON DELETE CASCADE`.

O SQLite do D1 não altera a nulidade de coluna. Tornar `password_hash` nulo exige recriar a tabela `users`. Com as FKs ativas, um `DROP TABLE users` pode apagar em cascata as linhas de `user_profiles`. É risco de perda de dados.

## História

Como pessoa que entra por GitHub, Google ou OTP, quero ter uma conta sem precisar criar senha nem username, e que o mesmo email não gere conta duplicada.

## Critérios de aceite

1. Dado a migration nova, quando aplicada, então existe `user_identities` com `id`, `user_id` (FK para `users`), `provider` (`github`, `google`, `email_otp`), `provider_user_id`, `email`, `email_verified`, `created_at` e `UNIQUE(provider, provider_user_id)`.
2. Dado uma conta sem senha (regra de P2 do índice), quando alguém chama `/login` com o username dela e qualquer senha, então a resposta é `401 "Invalid credentials"`, sem `500`.
3. Dado uma conta sem senha, quando ela chama `/change-password`, então a resposta segue o contrato de LOGIN-02 (sem `500`) e a tela mostra a mensagem de LOGIN-09.
4. Dado um login novo por OAuth ou OTP, quando a conta é criada, então o username é gerado pela regra de P3 do índice, é único e respeita o mínimo de 3 caracteres do `/signup`.
5. Dado um provedor que informa email verificado e já existe `users.email` igual, quando o login acontece, então cria-se só a linha em `user_identities` ligada ao usuário existente, sem usuário novo (política final em P4 e P5).
6. Dado um provedor que não confirma o email, quando o email já existe em `users`, então não há vínculo automático nem conta duplicada; a resposta segue P4.
7. Dado a migration rodando contra uma cópia do D1 com dados, quando concluída, então a contagem de `users`, `user_profiles` e `auth_logs` antes e depois é igual. O passo a passo (backup, ordem dos comandos e como evitar o `ON DELETE CASCADE` ao recriar `users`) está no ADR de LOGIN-02. Não é seguro supor que adiar as FKs impede o cascade: isso não foi verificado.

## Dados e permissões

- Tabelas: `users` (alterada), `user_identities` (nova).
- Sem permissão nova.

## Fora de escopo

- Tela para vincular ou desvincular provedores na conta logada.
- Definir senha para conta que só tem OAuth/OTP.

## Perguntas em aberto

- P2 (índice): `password_hash` nulo via recriação da tabela, ou marcador de "sem senha" que `verifyPassword` sempre rejeita (sem migration de `users`).
- P3 (índice): regra do username gerado.
- P4 e P5 (índice): linking sem email verificado e pré-sequestro de conta (vale para OAuth e para OTP).

## Referências

- `wrapper-api/terraform/migrations/0001_create_users.sql`, `0004_add_profiles_and_permissions.sql`
- `wrapper-api/docs/knowledge-base/MIGRATIONS.md`
