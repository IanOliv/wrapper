# LOGIN-09: Jornada e estados do login com OAuth e OTP

- **Origem:** issue #24
- **Fase:** 1
- **Squad dona:** 2 UX/UI & Motion (`ux-arquiteto-jornadas`, `a11y-auditor`, `motion-designer`)
- **Repo:** `wrapper` (`docs/design/`)
- **Depende de:** LOGIN-01, LOGIN-02

## Contexto

A tela `/Login` (`components/User/Login/Item.tsx`, dentro de `AuthLayout`) tem só username e senha. `/Register` (`components/User/Register`) e a troca de senha (`components/User/ChangePassword`) seguem o mesmo layout. As telas novas precisam do spec antes do código (handoff UX para FE).

## História

Como squad Front-end, quero a jornada e os estados do login com GitHub, Google e OTP especificados, para implementar as telas sem decidir design no código.

## Critérios de aceite

1. Dado `docs/design/login.md`, quando lido, então ele define a hierarquia da tela `/Login`: botões "Continuar com GitHub" e "Continuar com Google", entrada por código de email e o formulário de senha como fallback, com a ordem e o peso visual de cada um.
2. Dado o fluxo OTP, quando especificado, então há os passos "pedir código" e "digitar código", com os estados: enviando, código enviado (mensagem igual para email existente ou não), código errado, código expirado, limite de tentativas, `429` com tempo de espera, e "reenviar código" com contagem regressiva.
3. Dado o fluxo OAuth, quando especificado, então há os estados: redirecionando, voltando do provedor (troca em andamento), cancelado pelo usuário, `state` inválido ou expirado, email não verificado e conflito de conta (P4).
4. Dado a troca de senha para conta sem senha, quando especificada, então o spec diz o que a tela mostra (ex.: aviso de que a conta entra por GitHub, Google ou código).
5. Dado layout, quando especificado, então cobre desktop (≥ 768px) e mobile (< 768px) no `AuthLayout` atual.
6. Dado a11y, quando especificado, então o campo de código tem `label`, `inputmode="numeric"` e `autocomplete="one-time-code"`; erros usam `role="alert"`; o foco vai para o campo de código depois do envio; tudo funciona só com teclado.
7. Dado motion, quando especificado, então a transição entre passos usa tokens de `theme/tokens.ts` e vira corte seco com `prefers-reduced-motion`.
8. Dado os ícones dos provedores, quando definidos, então o spec diz a origem (Phosphor `GithubLogo` e `GoogleLogo`, ou marca oficial) e a regra de cor nos temas claro e escuro.

## Dados e permissões

Nenhum. Mensagens de erro mapeadas aos códigos de LOGIN-02.

## Fora de escopo

- Tela de vincular e desvincular provedores na conta.
- Mudanças em `/Register` além de um link para os métodos novos, se o spec pedir.

## Referências

- `apps/host/src/components/User/Login/Item.tsx`
- `docs/design/a11y-checklist.md`, `docs/design/motion.md`
