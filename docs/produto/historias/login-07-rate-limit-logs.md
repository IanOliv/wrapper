# LOGIN-07: Rate limit nas rotas de auth e logs sem segredo

- **Origem:** issue #24
- **Fase:** 1
- **Squad dona:** 4 Back-end & APIs (`be-integracoes-perf`), critérios de 5 Segurança (`sec-auditor`)
- **Repo:** `wrapper-api` (worker `auth`; Terraform se usar binding)
- **Depende de:** LOGIN-02

## Contexto

Nenhuma rota do worker `auth` tem limite de tentativas hoje. O ADR 0027 do `wrapper-api` deixou o rate limit de `/login` e `/change-password` como pendência. OTP e OAuth aumentam a superfície.

## História

Como responsável pela segurança, quero limitar tentativas por IP e por conta nas rotas de auth, para tornar inviável a força bruta de senha e de código OTP.

## Critérios de aceite

1. Dado o worker `auth`, quando lido, então existe um limitador reutilizável (chave por IP e por conta, janela e máximo configuráveis) que LOGIN-05 e LOGIN-06 aplicam às rotas de OTP e OAuth.
2. Dado `/login` e `/change-password`, quando o limite por IP é passado na janela documentada no ADR, então a resposta é `429` com `Retry-After`.
3. Dado `/login`, quando o limite por username é passado, então a resposta é `429`, mesmo trocando de IP.
4. Dado o `429`, quando devolvido, então o corpo é igual para conta existente e inexistente.
5. Dado `auth_logs`, quando há bloqueio, então existe registro com action `rate_limited` e a rota, sem senha, código, token ou segredo.
6. Dado qualquer rota de auth, quando um teste procura senha, código OTP, `code`, `state`, `refresh_token` ou `client_secret` nos registros de `auth_logs` e no `console` do worker, então não encontra.
7. Dado os testes do `wrapper-api`, quando rodam, então cobrem o `429` por IP e por conta e a volta ao normal depois da janela.

## Dados e permissões

- Mecanismo: binding de Rate Limiting do Workers, KV ou contador no D1. Decisão do Back-end, registrada no ADR.
- IP vem de `cf-connecting-ip`, como já é feito no `logAuthAttempt`.

## Fora de escopo

- WAF ou regras de rate limit na zona Cloudflare (dependem do domínio da #23).
- Rate limit nos outros workers.

## Referências

- `wrapper-api/docs/decisions/0027-auth-change-password.md` (Próximos passos)
- `wrapper-api/terraform/workers/auth/src/lib/db.mjs` (`logAuthAttempt`)
