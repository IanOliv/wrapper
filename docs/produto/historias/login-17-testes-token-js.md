# LOGIN-17: Testes de que o token não fica legível em JavaScript

- **Origem:** issue #24
- **Fase:** 2
- **Squad dona:** 5 CI/CD, Segurança & Auditoria (`sec-auditor`, `qa-e2e`)
- **Repo:** `wrapper` (`apps/host/e2e`, Playwright)
- **Depende de:** LOGIN-12, LOGIN-15, LOGIN-16

## Contexto

A troca de `localStorage` por cookie `HttpOnly` só tem valor se nenhum caminho devolver o token ao JS. O repo tem um e2e de fumaça e não tem CI.

## História

Como responsável pela segurança, quero testes que provem que o token de sessão nunca fica acessível ao JavaScript da página, para garantir que um XSS não leve a sessão.

## Critérios de aceite

1. Dado um usuário logado no e2e, quando a página avalia `document.cookie`, então os cookies de sessão não aparecem.
2. Dado o mesmo usuário, quando o teste lê todo o `localStorage` e o `sessionStorage`, então não há JWT (padrão `eyJ...\.eyJ...`).
3. Dado as respostas de rede de login, OTP, troca OAuth, `/session` e `/refresh`, quando inspecionadas pelo Playwright, então nenhum corpo contém JWT.
4. Dado os cookies do contexto do navegador, quando lidos pela API do Playwright, então os de sessão têm `httpOnly: true`, `secure: true` e o `sameSite` decidido.
5. Dado as props passadas a um remote, quando inspecionadas, então não contêm JWT.
6. Dado `npm run e2e`, quando roda, então a suíte passa; o README da pasta diz onde ela roda enquanto não houver CI.

## Dados e permissões

Usuário de teste com perfil mínimo.

## Fora de escopo

- Pentest manual.

## Referências

- `apps/host/e2e`
- `AGENTS.md` (lacuna: token em `localStorage`)
