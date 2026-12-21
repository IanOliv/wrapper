# LOGIN-08: Segredos de OAuth e email só no worker

- **Origem:** issue #24
- **Fase:** 1
- **Squad dona:** 5 CI/CD, Segurança & Auditoria (`sec-auditor`, `ops-pipeline`)
- **Repo:** `wrapper-api` (secrets do worker `auth`, Terraform) e `wrapper` (verificação do bundle)
- **Depende de:** LOGIN-02

## Contexto

OAuth exige `client_secret` por provedor e o envio de email exige uma chave. O host só tem variáveis `VITE_*`, que vão para o bundle público. A issue exige que nenhum segredo novo vire `VITE_*`.

## História

Como responsável pela segurança, quero os segredos de OAuth e de email só como secrets do worker, com processo por ambiente, para que nenhum deles chegue ao navegador nem ao repositório.

## Critérios de aceite

1. Dado o worker `auth`, quando configurado, então os `client_secret` de GitHub e Google, a chave do provedor de email e o `JWT_SECRET` existem só como secrets do worker (`wrangler secret` ou o equivalente no Terraform), um conjunto por ambiente (dev e prod).
2. Dado o repositório `wrapper-api`, quando inspecionado, então nenhum desses valores aparece em arquivo versionado, `wrangler.toml`, `.tf` ou `.tfvars` commitado.
3. Dado o `wrapper`, quando `npm run build` termina, então uma busca nos arquivos de `apps/host/dist` pelos nomes e pelos valores de teste dos segredos não encontra nada.
4. Dado `apps/host`, quando lido, então nenhuma variável `VITE_*` nova carrega segredo. Os `client_id` não precisam ir ao front, porque o fluxo começa no worker.
5. Dado o worker sem algum secret obrigatório, quando a rota que o usa é chamada, então a resposta é `500` com mensagem genérica, sem o nome nem o valor do segredo.
6. Dado o processo de rotação, quando documentado no ADR de LOGIN-02, então diz quem roda, onde fica o valor (ex.: Vault do homelab) e como trocar sem derrubar sessões.

## Dados e permissões

Nenhum dado de produto.

## Fora de escopo

- CI para rodar a busca do critério 3 (não existe `.github/workflows/`). A busca pode ser um script local até lá.

## Referências

- `AGENTS.md` (variáveis de ambiente, lacunas)
- `wrapper-api/terraform/`
