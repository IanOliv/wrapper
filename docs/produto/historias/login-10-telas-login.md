# LOGIN-10: Telas e cliente de login com OAuth e OTP no host

- **Origem:** issue #24
- **Fase:** 1
- **Squad dona:** 3 Front-end & Microcomponentes (`fe-dev-shell`), revisão `fe-revisor`
- **Repo:** `wrapper` (`apps/host/src/components/User/Login`, `utils/auth/`)
- **Depende de:** LOGIN-02, LOGIN-09; ponta a ponta precisa de LOGIN-05 e LOGIN-06 em dev

## Contexto

O cliente de auth (`utils/auth/api.ts`) tem `login`, `signup`, `refreshSession`, `fetchProfile` e `changePassword`. Na fase 1 a sessão continua no `localStorage` (`store/session`), com o mesmo `addSession` de hoje.

## História

Como pessoa que quer entrar no Wrapper, quero escolher entre GitHub, Google, código por email ou senha na tela de login, para usar o método que eu preferir.

## Critérios de aceite

1. Dado `/Login`, quando aberta, então mostra os métodos na ordem e nos estados de LOGIN-09; o formulário de senha atual continua funcionando sem regressão.
2. Dado "Continuar com GitHub" (ou Google), quando clicado, então o navegador vai para `GET <VITE_AUTH_API_URL>/oauth/<provider>/start`. Nenhum `client_id` ou segredo existe no bundle.
3. Dado a volta do provedor com `#code=` no fragmento, quando o host carrega, então chama `POST /oauth/exchange` uma vez, apaga o fragmento da URL (`history.replaceState`) e grava a sessão pelo `addSession`. Depois redireciona com o `safeFrom` atual.
4. Dado o fluxo OTP, quando o usuário pede e digita o código, então o host chama as rotas de LOGIN-02 e grava a sessão do mesmo jeito do login por senha.
5. Dado cada erro do contrato (400, 401, 409, 429), quando ocorre, então a tela mostra o estado de LOGIN-09; o `429` mostra o tempo de `Retry-After`.
6. Dado `utils/auth/types.ts` e `api.ts`, quando lidos, então têm os tipos e as funções novas, sem duplicar `postJson` e `parseJson`.
7. Dado `npm run e2e`, quando roda com as rotas de auth interceptadas, então cobre: login por senha, OTP feliz, OTP com código errado, retorno OAuth com código válido e com código reusado.
8. Dado `npm run build` e o pre-commit, quando rodam, então passam.

## Dados e permissões

Consome as rotas de LOGIN-02. Nenhuma permissão nova no host.

## Fora de escopo

- Sessão por cookie (LOGIN-15).
- Tela de vincular provedores.

## Referências

- `apps/host/src/components/User/Login/Item.tsx` (`safeFrom`)
- `apps/host/src/utils/auth/api.ts`, `types.ts`
- `apps/host/e2e`
