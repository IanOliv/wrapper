# LOGIN-05: Login por OTP enviado por email

- **Origem:** issue #24
- **Fase:** 1 (o envio real em produção depende de domínio remetente; ver P6)
- **Squad dona:** 4 Back-end & APIs (`be-integracoes-perf`), revisão de 5 Segurança (`sec-auditor`)
- **Repo:** `wrapper-api` (worker `auth`, migration nova)
- **Depende de:** LOGIN-02, LOGIN-03, LOGIN-04, LOGIN-07 (limitador), LOGIN-08 (secret de email); provedor de email (P6)

## Contexto

O projeto não envia email hoje (ADR 0027 do `wrapper-api`). O OTP é um código de 6 dígitos digitado na própria tela, o que funciona bem no PWA instalado. É alvo óbvio de força bruta.

## História

Como pessoa sem senha ou que prefere não usá-la, quero receber um código no meu email e digitá-lo na tela de login, para entrar sem depender de terceiro.

## Critérios de aceite

1. Dado um email válido, quando o cliente pede o código, então a resposta é a mesma (ex.: `202`, corpo genérico) exista ou não conta com esse email, para não revelar contas.
2. Dado o pedido, quando processado, então o código tem 6 dígitos de fonte criptográfica (`crypto.getRandomValues`) e o banco guarda só o hash, com `expires_at`, `attempts` e `used_at`. Nunca o código em claro.
3. Dado um código, quando passa o TTL documentado no ADR (sugestão: 10 min), então a verificação devolve `401` e o código não serve mais.
4. Dado um código já usado, quando verificado de novo, então a resposta é `401`.
5. Dado um código, quando o limite de tentativas erradas é atingido (sugestão: 5), então ele é invalidado e é preciso pedir outro.
6. Dado um novo pedido para o mesmo email, quando emitido, então o código anterior deixa de valer.
7. Dado um código certo, quando verificado, então a resposta é o `LoginResponse`. Se não houver conta, ela é criada pela rotina de LOGIN-03 e ganha a identidade `email_otp` (LOGIN-04).
8. Dado o envio, quando acontece, então o email sai pelo provedor de P6, com a chave só como secret do worker (LOGIN-08).
9. Dado `auth_logs`, quando lido, então há `otp_request` e `otp_verify` com status, sem código, hash nem email em claro no campo de ação.
10. Dado `/otp/request` e `/otp/verify`, quando chamados em excesso, então usam o limitador de LOGIN-07 por IP e por email.
11. Dado uma conta existente criada por senha, quando alguém entra nela por OTP, então vale a política de P5 (pré-sequestro: a senha definida por quem criou a conta continuaria valendo).
12. Dado os testes do `wrapper-api`, quando rodam, então cobrem resposta igual para email existente e inexistente, TTL, reuso, limite de tentativas e invalidação por novo pedido, com o envio de email trocado por um dublê.

## Dados e permissões

- Tabela nova (ex.: `otp_codes`: `id`, `email`, `code_hash`, `expires_at`, `attempts`, `used_at`, `created_at`) ou KV com TTL. Decisão do Back-end.
- Rotas públicas. O limite de pedidos por email e por IP fica em LOGIN-07.

## Fora de escopo

- Magic link.
- "Esqueci a senha" por email (pode reaproveitar a infra depois).

## Perguntas em aberto

- P6 (índice): provedor de email e domínio remetente com SPF/DKIM.
- P7 (índice): OTP para email sem conta cria conta (recomendado, pela decisão de perfil mínimo) ou recusa?
- P5 (índice): entrada por OTP em conta criada por senha sem email verificado.

## Referências

- `wrapper-api/docs/decisions/0027-auth-change-password.md`
