# LOGIN-11: Domínio comum e apps OAuth de produção

- **Origem:** issue #24
- **Fase:** 2 (depende do domínio da #23)
- **Squad dona:** 5 CI/CD, Segurança & Auditoria (`ops-pipeline`, `sec-auditor`)
- **Repo:** `wrapper-api` (Terraform, rotas e custom domains dos workers), `wrapper` (deploy do host), consoles do GitHub e do Google
- **Depende de:** issue #23 (migração para Cloudflare e domínio final); LOGIN-06

## Contexto

Os workers estão em `*.workers.dev`, que está na Public Suffix List. Um cookie emitido ali é de terceiros para o host, e o Safari o bloqueia. A decisão da #24 exige host e API no mesmo site (ex.: `app.<dominio>` e `api.<dominio>` ou `auth.<dominio>`). As redirect URIs de OAuth também precisam do domínio final.

## História

Como responsável pela operação, quero host e workers num domínio comum e os apps OAuth registrados com as URIs exatas de cada ambiente, para que o cookie de sessão seja first-party e o OAuth funcione em produção.

## Critérios de aceite

1. Dado o domínio da #23, quando configurado, então o host e todos os workers chamados pelo host (`auth`, `api`, `ai` e os demais usados por remotes) respondem em subdomínios do mesmo domínio registrável, por ambiente (dev e prod).
2. Dado os apps OAuth do GitHub e do Google, quando registrados, então cada ambiente tem o seu app (ou client) com a lista exata de redirect URIs do callback do worker `auth`, sem wildcard.
3. Dado a allowlist de URLs do host no worker `auth` (LOGIN-06), quando lida, então contém só as origens do domínio novo de cada ambiente.
4. Dado o host, quando lido, então `VITE_AUTH_API_URL` e `VITE_WRAPPER_API_URL` de produção apontam para os subdomínios novos.
5. Dado o provedor de email (P6), quando o domínio existe, então o remetente do OTP usa esse domínio com SPF e DKIM válidos.
6. Dado a mudança, quando concluída, então há ADR ou nota em `docs/adr/` e linha no `CHANGELOG.md` (`auditor-trilha`).

## Dados e permissões

Nenhum dado de produto.

## Fora de escopo

- A migração em si (#23).

## Perguntas em aberto

- P9 (índice): como o dev local (`localhost:5173`) fala com a API na fase 2, já que `localhost` contra o domínio é cross-site para cookie? Opções: proxy do Vite, worker local via `wrangler dev`, ou subdomínio de dev.

## Referências

- Issue #23
- `AGENTS.md` (variáveis de ambiente)
