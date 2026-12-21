# LOGIN-16: Contrato dos remotes sem a prop `token`

- **Origem:** issue #24
- **Fase:** 2
- **Squad dona:** 3 Front-end & Microcomponentes (`fe-integrador-remotes`)
- **Repo:** `wrapper` (`apps/host/src/remotes/types.ts`, `pages/DynamicModule`) e repos dos remotes que usam `token`
- **Depende de:** LOGIN-13, LOGIN-15

## Contexto

`HostRemoteProps` (`remotes/types.ts`) passa `token` aos remotes para que chamem os workers com `Bearer`. Levantamento nos repos locais:

- `chat` (`remotes-manifest/remotes.manifest.json`): usa a prop para falar com o worker `ai`, segundo o comentário em `types.ts`. O repo `ingredient-chat` não está clonado; não verificado no código;
- `ingredient-feature-flag`: usa `token` com `Bearer` para listar e alterar ingredients (`apps/feature-flag/src/FeatureFlag/Ingredients.tsx`);
- `ingredient-arfiti`: declara `token` no tipo, mas não usa;
- template `ingredient` (cópia local): não declara `token`.

As histórias GUI-04 e GUI-05 (issue #22) também planejam usar `token`.

Com o cookie no domínio comum, um remote servido de outra origem só manda o cookie se chamar os workers com `credentials: 'include'` e se a origem do host estiver no CORS (LOGIN-13). A chamada sai do documento do host, então a origem é a do host.

## História

Como autor de remote, quero um contrato claro de como chamar a API depois que o token sai do JS, para que chat, feature-flag e os próximos remotes continuem funcionando.

## Critérios de aceite

1. Dado `HostRemoteProps`, quando lido, então a prop `token` não existe mais (ou fica marcada como obsoleta até a data do ADR, P11a) e o comentário explica a regra nova: chamar os workers com `credentials: 'include'`.
2. Dado `DynamicModule`, quando renderiza um remote, então não passa token.
3. Dado o remote `chat`, quando aberto logado, então lista sessões e envia mensagens só com cookie.
4. Dado cada remote que hoje lê `token` (levantamento no critério 6), quando atualizado, então funciona só com cookie e é publicado antes de o host remover a prop.
5. Dado um remote ainda não atualizado, quando aberto durante a transição, então o comportamento segue o ADR (prop obsoleta ainda presente ou mensagem de erro clara), sem tela branca.
6. Dado a história, quando concluída, então há a lista dos remotes que usavam `token`, com o repo de cada um.
7. Dado o template `ingredient` usado pela skill `criar-ingredient`, quando lido, então ele não usa `token` (hoje a cópia local não declara; conferir a branch `feat/module-federation-component-template`).

## Dados e permissões

Sem dado novo. `nav.requiredPermission` continua igual.

## Fora de escopo

- Mudanças de UI nos remotes.

## Perguntas em aberto

- P11a (índice): remover `token` de vez ou manter obsoleto durante a transição?

## Referências

- `apps/host/src/remotes/types.ts`
- `apps/host/src/pages/DynamicModule/DynamicModule.tsx`
- `docs/produto/historias/generative-ui-04-remote-nav.md`, `generative-ui-05-prompt-geracao.md` (só leitura)
