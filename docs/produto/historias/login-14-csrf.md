# LOGIN-14: Proteção contra CSRF nas rotas que mudam estado

- **Origem:** issue #24
- **Fase:** 2
- **Squad dona:** 5 CI/CD, Segurança & Auditoria (`sec-auditor`); implementação pelo 4 Back-end
- **Repo:** `wrapper-api` (todos os workers que aceitam cookie)
- **Depende de:** LOGIN-12, LOGIN-13

## Contexto

Com a sessão em cookie, o navegador anexa a credencial sozinho. A decisão da #24 pede `SameSite=Lax` ou `Strict` mais checagem de `Origin` nas rotas que mudam estado.

## História

Como pessoa logada, quero que outro site não consiga agir em meu nome usando meu cookie, para que trocar senha, sair ou mexer em ingredients só aconteça a partir do Wrapper.

## Critérios de aceite

1. Dado uma requisição `POST`, `PUT`, `PATCH` ou `DELETE` autenticada por cookie, quando o header `Origin` falta ou não está na allowlist do ambiente, então a resposta é `403` e nada muda no banco.
2. Dado a mesma requisição vinda de origem permitida, quando chega, então segue normal.
3. Dado as rotas de login sem sessão (`/login`, `/otp/*`, `/oauth/exchange`), quando recebem `Origin` fora da allowlist, então também respondem `403` (evita login CSRF).
4. Dado o callback OAuth (`GET`), quando chega, então a proteção é o `state` de LOGIN-06, não a checagem de `Origin`.
5. Dado nenhuma rota `GET`, quando revisada, então nenhuma muda estado.
6. Dado os testes, quando rodam, então cobrem `Origin` ausente, `Origin` de outro site e `Origin` permitida em pelo menos `/change-password`, `/logout` e uma rota de ingredient.

## Dados e permissões

Allowlist de origens compartilhada com LOGIN-13.

## Fora de escopo

- Token anti-CSRF sincronizado (só se a checagem de `Origin` não bastar, decisão do `sec-auditor`).

## Perguntas em aberto

- P10 (índice): `SameSite=Lax` ou `Strict`? `Strict` pode derrubar a sessão ao voltar do provedor OAuth.

## Referências

- Issue #24, seção Decisões
