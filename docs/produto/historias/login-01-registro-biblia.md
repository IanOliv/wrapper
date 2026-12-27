# LOGIN-01: Registrar métodos de login e política de contas na bíblia

- **Origem:** issue #24
- **Fase:** 1 (não depende do domínio)
- **Squad dona:** 1 Produto (`produto-curador-biblia`)
- **Repo:** `wrapper` (`docs/biblia.md`)
- **Depende de:** nenhuma

## Contexto

A bíblia lista as telas de conta (`/Login`, `/Register` oculta, `/Profile`), mas não diz como o usuário se autentica nem qual é a política de contas. A issue #24 fechou as decisões (2026-12-21): OAuth GitHub e Google, mais OTP por email; senha continua como fallback; passkeys e magic link ficam fora; contas só se ligam por email verificado; o primeiro login recebe o perfil mínimo sem aprovação de admin; a sessão passa para cookie `HttpOnly`. Não há conflito com a bíblia, só a falta do registro.

## História

Como squad Produto, quero os métodos de login e a política de contas registrados na bíblia, para que UX, Front-end e Back-end trabalhem sobre a mesma fonte da verdade.

## Critérios de aceite

1. Dado `docs/biblia.md`, quando lido, então há uma seção "Autenticação e contas" com os métodos aceitos (senha, OAuth GitHub, OAuth Google, OTP por email) e os métodos fora de escopo (passkeys, magic link).
2. Dado a mesma seção, quando lida, então ela define a política de linking: ligar contas pelo mesmo email só quando o provedor confirma o email como verificado; nos demais casos, a regra decidida na pergunta P4 do índice.
3. Dado a mesma seção, quando lida, então ela nomeia o perfil atribuído no primeiro login (decisão P1 do índice) e diz que não há aprovação de admin, inclusive para o `/signup` por senha.
4. Dado a mesma seção, quando lida, então ela diz que a sessão fica em cookie `HttpOnly; Secure; SameSite` emitido pelo worker de auth e que isso exige host e API no mesmo site (dependência da #23).
5. Dado a seção "Fora de escopo" da bíblia, quando lida, então passkeys e magic link aparecem nela, com a referência à #24.
6. Dado o "Histórico de mudanças", quando lido, então há uma linha datada que cita a #24.

## Dados e permissões

Nenhum dado novo. O perfil mínimo citado tem de existir no seed do `wrapper-api` (`0005_seed_roles_and_permissions.sql`).

## Fora de escopo

- O ADR técnico no `wrapper-api` (fica com LOGIN-02).
- Demais TODOs da bíblia.

## Perguntas em aberto

Depende das respostas P1 (perfil) e P4 (linking) do índice para fechar os critérios 2 e 3.

## Referências

- `docs/biblia.md`
- `docs/produto/historias/login-indice.md`
