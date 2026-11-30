# Continuidade do projeto

Atualizado em 2026-11-30.

## Estado atual

- Repositório: `https://github.com/vulmarjunior/siteibopvh`
- Branch de continuidade: `main` (produção)
- Branch em andamento: `main` — E2, E3 e E4 homologadas e em produção; **E5 (ciclos e calendário) publicada e homologada em 27/10/2026; decisões da proveniência editorial tomadas em 27/10/2026 (Rev. 3), decisões 1, 2 e 5 implementadas e publicadas na Rev. 4 (PR [#25](https://github.com/vulmarjunior/siteibopvh/pull/25), squash `7695173`); edição órfã removida; E6 publicada em 27/10/2026 com o ciclo `adultos-2026-11-29`**; decisão 3 concluída — E7 homologada em 30/11/2026
- Hospedagem: Vercel, projeto `ibopvh`
- Produção: `https://ibopvh.com.br`
- Alias Vercel: `https://ibopvh.vercel.app`
- Deploy: automático após merge/push na branch `main`
- Banco e autenticação: Supabase
- E-mail: Resend; registros do Google Workspace permanecem preservados no DNS
- DNS autoritativo: Vercel (`ns1.vercel-dns.com` e `ns2.vercel-dns.com`)
- **Segurança (24/11/2026):** RLS habilitada nas tabelas do Relógio de Oração (`PrayerSentinel`, `PrayerHandover`, `PrayerTopic`, `PrayerPraise`) e da história da igreja (`ChurchPastorate`, `ChurchHistoryItem`); advisors críticos do Supabase removidos. Correção versionada no PR [#26](https://github.com/vulmarjunior/siteibopvh/pull/26), squash `6c05b87`, com CI e deploy Vercel Production verdes.

## Homologado em 30/11/2026 — performance da EBD

- PR [#27](https://github.com/vulmarjunior/siteibopvh/pull/27) integrado por squash (`b817378`) e **homologado pelo responsável em 30/11/2026**: funções em `gru1`, schema fora do caminho da requisição, cache de CDN nas rotas públicas, rota da lição reduzida e prefetch das lições vizinhas.
- Medições após o deploy: `/api/ebd/cycles` **2,53 s** no primeiro acesso (antes 24,2 s) e **0,28 s** com `X-Vercel-Cache: HIT`; lição **2,09 s** no primeiro acesso e **0,14 s** com HIT; `/ebd` com HIT; `x-vercel-id: gru1::gru1`.
- O schema da EBD passa a ser mantido pela migration idempotente `20261130120000_ebd_schema_idempotente`; o bootstrap manual é `npm run db:ensure-ebd`. **Não executar** a migration histórica `20261027120000_ebd_editions_cycles` em banco com conteúdo.
- Validação local concluída (tsc, lint, 213 testes, build). A janela de ociosidade longa pode ser acompanhada nas próximas visitas; `/ebd` continua `noindex`.

## E7.1 publicado em 30/11/2026 — slug e período editorial

- PR [#28](https://github.com/vulmarjunior/siteibopvh/pull/28) integrado por squash (`450913c`): `EbdEdition` ganhou `slug` único e `editorialPeriod`; criação, correção de metadados e importação usam o slug persistido.
- Migration `20261130130000_ebd_editorial_period` aplicada no Supabase. O backfill inicial gerou `2022-1t-dultos`; a edição foi corrigida para `2022-1t-adultos` e a migration idempotente `20261130140000_ebd_edition_slug_fix` foi publicada no PR [#29](https://github.com/vulmarjunior/siteibopvh/pull/29) (squash `45409a5`).
- Conferência em produção: `/api/ebd/cycles` e a lição retornam `edition.slug = 2022-1t-adultos`; lições, ciclo, PDF e URLs da 1T2022 não mudaram.
- `year`/`quarter` continuaram obrigatórios nesta entrega. E7.2/E7.3 foram publicadas na sequência; E7.4 está em homologação. `/ebd` continua `noindex`.

## E7 publicada e homologada em 30/11/2026 — período editorial

- PR [#30](https://github.com/vulmarjunior/siteibopvh/pull/30) integrado por squash (`c9cce3d`); migration `20261130150000_ebd_edition_year_quarter_optional` aplicada, permitindo `year`/`quarter` nulos sem alterar valores existentes.
- JSON 1.1.0 aceita `(year + quarter)` ou `period`; 1.0.0 continua exigindo ano/trimestre. Edições por período ganham slug próprio e novos PDFs vão para `ebd/<slug>/`; o caminho legado continua aceito.
- Admin e leitor exibem o período quando presente, com fallback para “Nº trimestre de AAAA”. O extrator ganhou `--schema-version 1.1.0` e `--period`.
- Conferência em produção: ciclo `adultos-2026-11-29` com 13 lições, `edition.slug = 2022-1t-adultos`, ano/trimestre 2022/1, PDF e URLs da 1T2022 preservados; `/ebd` 200 com `noindex`.
- E7.4 foi **homologada pelo responsável em 30/11/2026**. A criação sintética por período está coberta por testes de rota, mas não foi executada no preview porque o ambiente de Preview não tem banco/schema da EBD. `/ebd` continua `noindex`; a abertura pública é decisão separada.

## Retomar em outro computador

```bash
git clone https://github.com/vulmarjunior/siteibopvh.git
cd siteibopvh
git checkout main
npm install
npx prisma generate
```

Crie `.env.local` a partir de `.env.example`. Os valores secretos não ficam no GitHub; obtenha-os nos projetos Vercel/Supabase/Resend. Para a EBD, o bucket `ebd` do Supabase Storage e as variáveis `SUPABASE_SERVICE_ROLE_KEY`/`VITE_SUPABASE_*` precisam estar configurados — ver `docs/planos/E4_STORAGE_SETUP.md`.

**Atenção ao estado deste checkout:** o `.env.local` da máquina anterior aponta para o projeto de homologação `nvjxhfdoxpcdraovgsuu`, que não responde (`tenant/user not found`), e o `.env.production.local` tem os valores sensíveis redigidos (`[SENSITIVE]`). Não reutilize esses arquivos como se fossem produção. No novo PC, obtenha `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `VITE_SUPABASE_*` e `RESEND_API_KEY` no Vercel/Supabase; nunca comite esses valores. O sandbox local opcional usa `.env.ebd-local` com Postgres em `127.0.0.1:55432` e Storage em `127.0.0.1:5555`.

O PDF de origem **não é versionado**. Para retomar, copie `PalavraeVida-1T2022-Digital.pdf` para `materiais/ebd/2022/1T/adultos/` e confira o SHA-256 `5b359ca876e682a25e29b14af0aa2f24b0cea3a7389be635d22f39da38fec204` e o tamanho `4.850.159` bytes. O JSON completo das 13 lições (`importacao-1t2022-completo.json`) e o JSON de teste com hash alterado são locais e ignorados pelo Git. Se não existirem no novo PC, gere o JSON completo com `scripts/ebd/extract-quarter.py` e crie o JSON de teste alterando `source.sha256` para 64 zeros.

Validação local:

```bash
npm test
npm run lint
npm run build
```

## Retomada em 28/10/2026 (outro PC)

**Onde paramos:** E5 homologada e E6 publicada em 27/10/2026. O ciclo oficial
`cmvrhwa1e0002x7g1r8d2m5yw` (`adultos-2026-11-29`) está no ar: início
29/11/2026, domingo, sem exceções, 13 lições até 21/02/2027, período
**Novembro de 2026 a fevereiro de 2027**. O ciclo de homologação
`adultos-2027-09-05` permanece arquivado.

**Referência Git:** `main` em `8e77de0` (commit documental da E6), árvore limpa,
CI verde e deploy Vercel Production concluído. Antes de começar, rode
`git pull --ff-only origin main`.

**Próxima entrega:** decisão 3 — generalização do período editorial (opção D):
`editorialPeriod`, ano/trimestre opcionais, slug e caminho do PDF desacoplados,
JSON v1.1 aceitando v1.0.0. Não remover o `noindex` nem compartilhar links
públicos antes dessa entrega.

**Leitura mínima:** `AGENTS.md`, `agente.md`, `docs/MASTER_PLAN.md`,
`docs/PENDENCIAS.md`, `docs/planos/INDEX.md`,
`docs/planos/PLANO_EBD_DIGITAL.md`, `docs/planos/E5_PROVENIENCIA_EDITORIAL.md`
§17 e `docs/planos/E5_HOMOLOGACAO.md`.

**Acesso necessário:** login de admin com `ebd:manage` e credenciais
Vercel/Supabase para operações de produção. O navegador desta sessão estava
desconectado no encerramento; no novo PC, use um navegador ou a API admin com
sessão válida. A limpeza da edição órfã já foi concluída; o script
`scripts/ebd/cleanup-orphan-edition.ts` permanece apenas para casos futuros.

**Conferência rápida de produção:**

```bash
curl -s https://www.ibopvh.com.br/api/ebd/cycles
curl -s -o /dev/null -w "%{http_code}\n" https://www.ibopvh.com.br/ebd
curl -s -o /dev/null -w "%{http_code}\n" https://www.ibopvh.com.br/api/ebd/quarters
```

## Encerramento em 24/11/2026 (segurança/RLS)

**Onde paramos:** correção de segurança concluída e publicada. Os advisors do
Supabase apontavam `RLS Disabled in Public` em tabelas criadas pelo auto-schema
de runtime. Foram protegidas com RLS sem políticas:

- `PrayerSentinel`, `PrayerHandover`, `PrayerTopic` e `PrayerPraise`
  (Relógio de Oração);
- `ChurchPastorate` e `ChurchHistoryItem` (história da igreja).

O runtime (`src/api/public/prayerSentinel.ts`, `src/api/admin/prayer.ts`,
`src/api/public/history.ts`) e o cron (`api/cron/weekly-reading.ts`) agora
aplicam `ENABLE ROW LEVEL SECURITY` de forma idempotente; as migrations
`20261124120000_enable_rls_prayer_tables` e
`20261124130000_enable_rls_church_tables` foram espelhadas em
`prisma/migrations/` e `supabase/migrations/`. O cron também passou a proteger
as tabelas de Veredas que ele cria (`CuradoriaCurso`, `CuradoriaCursoAula`,
`CuradoriaCursoMaterial`, `CuradoriaCursoPessoa` e `CuradoriaItemRelacionado`).

**Referência Git:** `main` em `6c05b87` (PR
[#26](https://github.com/vulmarjunior/siteibopvh/pull/26), squash), árvore
limpa, CI verde (47 s) e deploy **Vercel Production** concluído. Antes de
começar, rode `git pull --ff-only origin main`.

**Produção:** o SQL foi aplicado manualmente no SQL Editor do Supabase em
24/11/2026 pelo responsável; a verificação retornou `relrowsecurity = true` e
os advisors críticos de RLS foram removidos. Neste checkout não havia
credenciais de produção (`DATABASE_URL`/`DIRECT_URL` redigidas, Vercel CLI
deslogado e sem token do Supabase), por isso a aplicação não foi feita por CLI.

**Próxima entrega:** inalterada — decisão 3 / E7, generalização do período
editorial, antes de remover o `noindex` ou compartilhar links públicos do EBD.

## Veredas IBO

- Rotas públicas: `/veredas`, `/veredas/livros`, `/veredas/videos` e páginas individuais.
- Administração: Integrado à Central Administrativa em `/admin/veredas`.
- Cadastro de livros: ISBN com busca automática; quando não houver capa, o campo `Link da capa` permanece visível para preenchimento manual.
- Um único texto, `Por que indicamos?`, alimenta também o resumo usado nos cards.
- Temas podem ser selecionados ou criados durante o cadastro.
- Links de aquisição pedem URL e finalidade; fornecedor e texto público são derivados automaticamente.
- Cadastro de vídeos: link do YouTube preenche título, canal e miniatura.
- Comportamento homologado do vídeo deve ser preservado: quando `incorporavel` e `youtubeId` estiverem disponíveis, o player abre dentro do site; somente vídeos bloqueados direcionam ao YouTube.
- O botão de compartilhamento em livros e vídeos envia sempre a página oficial em `ibopvh.com.br`, nunca a loja ou o YouTube.

## EBD Digital

- **Status:** E2, E3 e E4 homologadas em 26/10/2026 e em produção; **E5 (ciclos de estudo e calendário) publicada e homologada em 27/10/2026; decisões da proveniência editorial tomadas em 27/10/2026 (Rev. 3), decisões 1, 2 e 5 implementadas e publicadas na Rev. 4 (PR [#25](https://github.com/vulmarjunior/siteibopvh/pull/25), squash `7695173`); edição órfã removida; E6 publicada em 27/10/2026 com o ciclo `adultos-2026-11-29`**; decisão 3 pendente.
- **Produção:** a E5 está no ar em `https://ibopvh.com.br` (PR [#21](https://github.com/vulmarjunior/siteibopvh/pull/21), squash `a66add8`). A **Rev. 4** (PR [#25](https://github.com/vulmarjunior/siteibopvh/pull/25), squash `7695173`) foi publicada em 27/10/2026; smoke: `/api/ebd/cycles` 200, `/api/ebd/quarters` 404, `/api/ebd/admin/editions` 401 sem sessão e `/ebd` com `noindex`. O reset do schema foi aplicado no primeiro acesso e não havia conteúdo antigo a preservar. A edição órfã **2026/4/Adultos** (`cmvqucvhr00008o0q1h8ikx7v`) e o PDF do bucket foram removidos pelo responsável em 27/10/2026. A **homologação funcional** foi executada em 27/10/2026: edição `cmvr6pdrl0000ke0hu6kvcba4`, 13 lições importadas, ciclo `cmvr6v1iw000wke0hvc4p2qgq` (slug `adultos-2027-09-05`) publicado, validado no público e arquivado ao final. A **E5 foi homologada em 27/10/2026** com aceite do responsável. A **E6 foi publicada em 27/10/2026**: ciclo `cmvrhwa1e0002x7g1r8d2m5yw`, slug `adultos-2026-11-29`, início 29/11/2026, domingo, sem exceções, 13 lições até 21/02/2027, período **Novembro de 2026 a fevereiro de 2027**. `/ebd` está com o ciclo oficial no ar; o ciclo de homologação `adultos-2027-09-05` permanece arquivado.
- **Modelo (Rev. 2 do plano):** a **edição** (`EbdEdition`, a revista) é separada do **ciclo de estudo** (`EbdCycle`, o uso). O ciclo tem turma, data de início, dia da semana, revisão da âncora e status; cada lição tem uma posição e uma exceção (`RULE`, `RESCHEDULED`, `NO_MEETING`) em `EbdCycleLesson`. Ver [planos/REVISAO_2_CICLOS.md](planos/REVISAO_2_CICLOS.md).
- **Calendário:** `computeEbdSchedule` (`src/lib/ebd/schedule.ts`) é a única fonte das datas, em dias civis (`DATE`, sem fuso). Ajustar uma lição não move as seguintes; `NO_MEETING` desloca a lição e as seguintes em uma semana; reancorar preserva os ajustes manuais e os sinaliza como divergência; duas lições na mesma data são sinalizadas. `scheduledOn` grava só a data manual de `RESCHEDULED` — `RULE`/`NO_MEETING` ficam nulos para não guardar dado derivado.
- **Slugs permanentes:** edição `{ano}-{trimestre}t-{turma}`, lição `{edição}-licao-NN`, ciclo `{turma}-{data-da-lição-1}` (sufixo em colisão; nunca regerado).
- **Migração:** `prisma/migrations/20261027120000_ebd_editions_cycles` aplica **reset** do modelo anterior (`EbdQuarter`, `EbdLesson`, `EbdPdfAsset`), autorizado porque produção não tinha conteúdo EBD. Não há migração de dados. O auto-schema de runtime (`src/api/ebd-schema.ts`) detecta `EbdLesson.quarterId` e faz o mesmo reset uma vez; **o reset já foi aplicado em produção em 27/10/2026**.
- **Rotas públicas:** `/ebd` (ciclos, período de uso, busca e progresso) e `/ebd/licao/:slug` (leitor com data do encontro, índice do ciclo e proveniência no rodapé). APIs: `/api/ebd/cycles`, `/api/ebd/cycles/:slug`, `/api/ebd/lessons/:slug`, `/api/ebd/search?cycle=<slug>` e PDF em `/api/ebd/editions/:id/pdf`.
- **Admin:** `/admin/ebd` (edições), `/admin/ebd/:editionId` (PDF, importação, ciclos e lições), `/admin/ebd/ciclo/:cycleId` (agenda, `Reancorar o ciclo a partir desta data`, `Ajustar somente esta lição`, publicação do ciclo) e `/admin/ebd/licoes/:lessonId`, com permissão `ebd:manage`.
- **Preservado:** leitura reflow, fonte/tema, busca com trechos, progresso local por slug de lição, upload assinado, versionamento do PDF, validação de hash/tamanho e auditoria em `CuradoriaAuditoria`. `/ebd` continua `noindex` e fora do sitemap.
- **Amostra:** o banco local tinha 2 lições (L1/L2); o PDF tem **13**. A E6 precisa revisar e publicar o ciclo completo.
- **Extração:** `scripts/ebd/extract-quarter.py` (versionado) gera o JSON draft das 13 lições; instruções em `scripts/ebd/README.md`. O JSON completo gerado nesta máquina é local e ignorado.
- **Pendências por ambiente (E6):** a E6 foi publicada em 27/10/2026 com o ciclo `adultos-2026-11-29`; `/ebd`, busca, PDF, `noindex` e sitemap foram verificados. Próxima decisão: **decisão 3** (período editorial generalizado), antes de remover o `noindex` ou compartilhar links públicos.
- **Correção implementada e publicada em 27/10/2026 (Rev. 4, decisões 1, 2 e 5):** a edição nasce do JSON; ano, trimestre e turma são editáveis antes do primeiro PDF/lição/ciclo e ficam imutáveis depois; o import não bloqueia mais por proveniência e exibe a divergência como nota informativa. Esquema v1.0.0, hash e tamanho continuam como bloqueios. Evidência: PR [#25](https://github.com/vulmarjunior/siteibopvh/pull/25), squash `7695173`, 211 testes, lint e build verdes, deploy Production, smoke verde e homologação funcional em 27/10/2026. A edição órfã (decisão 4) foi removida no mesmo dia e a E5 foi homologada com aceite do responsável. Detalhes em [planos/E5_PROVENIENCIA_EDITORIAL.md](planos/E5_PROVENIENCIA_EDITORIAL.md) §17.

## Última validação

- **211 testes** aprovados em 30 arquivos (`npm test` / Vitest) em 27/10/2026, incluindo 9 de rota da API admin, 5 das regras de proveniência e 16 do calendário.
- `npx tsc --noEmit`, lint e build TypeScript/Vite aprovados em 27/10/2026.
- **Publicação da Rev. 4 em 27/10/2026:** PR [#25](https://github.com/vulmarjunior/siteibopvh/pull/25) mergeado (squash `7695173`); CI da `main` verde (44 s); deploy **Vercel Production**; smoke: `/api/ebd/cycles` 200, `/api/ebd/quarters` 404, `/api/ebd/admin/editions` 401 sem sessão e `/ebd` com `noindex`.
- **Deploy da E5 em 27/10/2026 (histórico):** CI da `main` verde; `/api/ebd/cycles` 200 com lista vazia, `/api/ebd/quarters` 404, `/api/ebd/admin/editions` 401 sem sessão, `/ebd` e APIs com `noindex`.
- **Limpeza da órfã em 27/10/2026:** edição `cmvqucvhr00008o0q1h8ikx7v` (2026/4/Adultos) e PDF do bucket `ebd` removidos pelo responsável via painel Supabase (Opção A); smoke pós-limpeza com `/api/ebd/cycles` 200 e `/ebd` 200.
- **Homologação da E5 em 27/10/2026:** edição `cmvr6pdrl0000ke0hu6kvcba4` e 13 lições importadas; ciclo `cmvr6v1iw000wke0hvc4p2qgq` (`adultos-2027-09-05`, revisão 2) com lição 3 no sábado, lição 5 sem encontro e lições 7/8 na mesma data; publicado, validado no público e arquivado. Busca “Pentateuco” com 3 resultados, PDF por URL assinada, progresso local e `noindex` em meta/header confirmados. Lighthouse: acessibilidade, boas práticas e SEO **1,00** em `/ebd` e na lição. **Aceite do responsável em 27/10/2026.**
- **Publicação da E6 em 27/10/2026:** ciclo `cmvrhwa1e0002x7g1r8d2m5yw`, slug `adultos-2026-11-29`, início 29/11/2026, domingo, sem exceções, 13 lições até 21/02/2027, período **Novembro de 2026 a fevereiro de 2027**. Verificado: `/api/ebd/cycles` 200, cycle detail 200, busca “Pentateuco” 3 resultados, PDF 200 `application/pdf`, `X-Robots-Tag: noindex, nofollow` e sitemap sem `/ebd`.
- EBD: 2 lições de amostra e extrator completo da 1T2022 (13 lições) validados em 26/10/2026; Lighthouse 1,00 nas páginas públicas e fluxo de upload/importação/publicação validados localmente na E4.
- **Próximo passo na EBD:** decisão 3 — generalização do período editorial (opção D), antes de remover o `noindex` ou compartilhar links públicos.
- Central Administrativa com layout 2.0 ativo em produção na `main` (Sidebar em 4 pilares, Header com Breadcrumbs, Command Palette `Ctrl+K` e Dashboard Executivo de KPIs).


## Regras de continuidade

- Não alterar funções já homologadas ao simplificar formulários.
- Não versionar `.env.local`, tokens, senhas ou chaves.
- Toda alteração deve passar por testes, lint e build antes de entrar na `main`.
- Registrar mudanças relevantes em `docs/CHANGELOG.md` e atualizar este arquivo quando o estado operacional mudar.
