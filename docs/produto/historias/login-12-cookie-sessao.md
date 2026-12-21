# LOGIN-12: Sessão em cookie HttpOnly, `/session`, `/logout` e refresh

- **Origem:** issue #24
- **Fase:** 2
- **Squad dona:** 4 Back-end & APIs (`be-dono-contratos`, `be-integracoes-perf`), revisão de 5 Segurança
- **Repo:** `wrapper-api` (worker `auth`)
- **Depende de:** LOGIN-11; LOGIN-05 e LOGIN-06

## Contexto

Verificado no worker `auth`:

- `/login` devolve `token` e `refresh_token` no corpo; o host os grava no `localStorage`;
- `/refresh` emite um access token sem `permissions` nem `profiles`. Os workers checam permissão pelo JWT, então um token renovado perde as permissões;
- o host nunca chama `refreshSession` (só existe em `utils/auth/api.ts`); a sessão morre em 1 h;
- não existe `/logout` no servidor.

Com cookie `HttpOnly`, o JS não lê nem apaga o token. O host precisa de um endpoint para saber quem está logado e de outro para sair.

## História

Como pessoa logada, quero que minha sessão fique num cookie que o JavaScript não lê, renove sozinha e termine quando eu saio, para que um script injetado não roube meu acesso.

## Critérios de aceite

1. Dado um login aceito (senha, OTP ou `POST /oauth/exchange`), quando respondido, então o worker manda `Set-Cookie` do access e do refresh com `HttpOnly; Secure; SameSite=Lax` (ou `Strict`, P10), `Path` mínimo, `Domain` do domínio comum e `Max-Age` igual à validade do token.
2. Dado o mesmo login, quando respondido, então o corpo não contém `token` nem `refresh_token`; mantém `user`, `permissions`, `profiles` e `expires_in`. É uma mudança intencional do `LoginResponse` da fase 1, registrada no ADR.
3. Dado `GET /session` com cookie válido, quando chamado, então devolve `user`, `permissions`, `profiles` e a expiração; sem cookie ou com cookie inválido, `401`.
4. Dado `POST /refresh` com o cookie de refresh, quando chamado, então emite novo access cookie com as mesmas `permissions` e `profiles` relidas do banco (corrige a perda atual).
5. Dado `POST /logout`, quando chamado, então o worker apaga os dois cookies (`Max-Age=0`) e registra `logout` em `auth_logs`.
6. Dado o período de transição, quando definido no ADR, então diz se `Authorization: Bearer` continua aceito para o navegador e até quando (P11a), e se continua para clientes fora do navegador, como `requests/call.http` e o perfil `profile-api-user` (P11b).
7. Dado o `docs/openapi.yaml` e o `wrapper/docs/contracts/auth.md`, quando lidos, então descrevem `/session`, `/logout`, o refresh por cookie, os nomes e atributos dos cookies e o `LoginResponse` sem token.
8. Dado os testes do `wrapper-api`, quando rodam, então cobrem atributos do cookie, corpo sem token, `/session`, refresh com permissões e logout.

## Dados e permissões

- Nomes dos cookies (sugestão `__Host-` não serve, porque precisa de `Domain`; usar `__Secure-wrapper_at` e `__Secure-wrapper_rt`). Decisão do Back-end.
- Revogação de refresh no servidor continua fora (ADR 0027); o logout só apaga os cookies.

## Fora de escopo

- Denylist ou versão de token.
- Leitura do cookie pelos outros workers (LOGIN-13).

## Referências

- `wrapper-api/terraform/workers/auth/src/index.mjs` (`handleRefresh`)
- `apps/host/src/utils/auth/api.ts` (`refreshSession` sem uso)
