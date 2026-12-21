# LOGIN-15: Host sem token em JavaScript

- **Origem:** issue #24
- **Fase:** 2
- **Squad dona:** 3 Front-end & Microcomponentes (`fe-dev-shell`), revisão `fe-revisor`
- **Repo:** `wrapper` (`apps/host/src`)
- **Depende de:** LOGIN-12, LOGIN-13

## Contexto

O host usa `session.token` para chamar APIs e também como sinal de "está logado". Pontos encontrados por busca em `apps/host/src`:

- `store/session/index.ts` (persistência em `localStorage`, chave `wrapper-session`);
- `components/User/Login/Item.tsx`, `ChangePassword/Item.tsx`, `Profile/Item.tsx`;
- `pages/DynamicModule/DynamicModule.tsx` (gate e prop `token`);
- `sections/CommandPalette/useItems.ts`, `sections/Header/AccountMenu.tsx`, `sections/Navigation/MoreSheet.tsx`;
- `store/ingredients/index.ts`;
- `utils/auth/api.ts` (`fetchProfile`, `changePassword`, `fetchDisabledIngredientUrls` com `Bearer`).

## História

Como pessoa logada, quero que o Wrapper funcione igual depois que o token sai do navegador, para ganhar segurança sem perder nenhuma tela.

## Critérios de aceite

1. Dado qualquer chamada do host aos workers, quando feita, então usa `credentials: 'include'` e não manda `Authorization`.
2. Dado o store de sessão, quando lido, então não guarda `token` nem `refreshToken`; guarda só `user`, `permissions`, `profiles` e a expiração. O `localStorage` não tem token.
3. Dado o carregamento do app, quando há cookie válido, então o host chama `GET /session` e mostra o usuário logado; sem cookie, mostra deslogado sem erro na tela.
4. Dado o sinal de "logado" nos pontos listados no contexto, quando lido, então vem do store de sessão (ex.: `session.user`), não de `session.token`.
5. Dado a expiração do access, quando chega, então o host chama `POST /refresh` antes de falhar; se o refresh falhar, limpa a sessão e leva para `/Login` com `from`.
6. Dado "Sair" no menu da conta, quando clicado, então o host chama `POST /logout` e limpa o store.
7. Dado sessões antigas no `localStorage` (chave `wrapper-session`), quando o app carrega, então o token antigo é apagado.
8. Dado `npm run e2e`, quando roda, então cobre login, recarregar a página logado, refresh e logout.
9. Dado `utils/auth/types.ts`, quando lido, então `LoginResponse` e `RefreshResponse` não têm mais `token` nem `refresh_token`, e há o tipo da resposta de `/session`.
10. Dado `npm run build` e o pre-commit, quando rodam, então passam.

## Dados e permissões

Consome `/session`, `/refresh` e `/logout` de LOGIN-12. O gate por `hasPermission` não muda.

## Fora de escopo

- Contrato dos remotes (LOGIN-16).

## Referências

- `apps/host/src/store/session/index.ts`
- `apps/host/src/utils/auth/api.ts`
