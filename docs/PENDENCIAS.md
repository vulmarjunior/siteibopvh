# Pendências

Fonte oficial das pendências deste projeto.

## Em aberto

- **2026-11-08 — EBD Digital: lentidão no primeiro acesso e na troca de lições (diagnóstico OIKOS).**
  **Correção publicada em 30/11/2026 (PR [#27](https://github.com/vulmarjunior/siteibopvh/pull/27), squash `b817378`).** Medições logo após o deploy: `/api/ebd/cycles` em **2,53 s** no primeiro acesso (antes 24,2 s) e **0,28 s** na repetição com `X-Vercel-Cache: HIT`; `/api/ebd/lessons/:slug` em **2,09 s** no primeiro acesso e **0,14 s** com HIT; `/ebd` com HIT; função confirmada em `gru1::gru1`. Falta a homologação de uso real. A branch moveu as funções para `gru1`, tirou o schema do caminho da requisição, adicionou cache de CDN, reduziu a rota da lição e fez prefetch das lições vizinhas. O schema passa a ser mantido pela migration idempotente `20261130120000_ebd_schema_idempotente`; o bootstrap manual é `npm run db:ensure-ebd`.
  Medições em produção: primeiro `/api/ebd/cycles` em **24,2 s** (1,5–1,6 s depois de aquecido); `/api/ebd/lessons/:slug` em **3,3–3,9 s**; conteúdo da lição com apenas 11,5 KB. Causas principais: cold start com **41 comandos de schema** em `ensureEbdSchema`, função em `iad1` (EUA) com banco em `sa-east-1` (São Paulo), `Cache-Control: no-store` nas rotas públicas e consultas sequenciais na rota da lição. **Risco:** `ensureEbdSchema` e a migration `20261027120000_ebd_editions_cycles` contêm `DROP TABLE`; não executar a migration existente em produção, que já tem 13 lições publicadas. Diagnóstico completo, medições e ordem de correção em [DIAGNOSTICO_PERFORMANCE_EBD.md](DIAGNOSTICO_PERFORMANCE_EBD.md). Próximo passo: homologar em uso real e acompanhar as métricas.

- **2026-10-27 — EBD Digital: E5 homologada e E6 publicada; decisão 3 (período editorial generalizado) pendente.**
  E1 concluída na edição real 1T2022; E2, E3 e E4 homologadas em 26/10/2026 e em
  produção. A Revisão 2 (aprovada em 27/10/2026) separou a **edição** (revista)
  do **ciclo de estudo** (uso), com data por lição, regra mais exceções e rótulo
  público por período — ver [planos/REVISAO_2_CICLOS.md](planos/REVISAO_2_CICLOS.md).
  A **E5 (ciclos de estudo e calendário)** foi mergeada (squash `a66add8`) e
  publicada em produção em 27/10/2026, com CI verde. O reset do schema foi
  aplicado no primeiro acesso e a produção estava sem conteúdo EBD
  (`/api/ebd/cycles` responde lista vazia; `/api/ebd/quarters` responde 404).
  A **E5 foi homologada em 27/10/2026**, após a execução funcional em produção
  (edição criada do JSON, PDF no bucket `ebd` real, 13 lições importadas, agenda
  montada, ciclo publicado, validado no público e arquivado) e as verificações
  manuais do bloco 10. A **E6 foi publicada em 27/10/2026** com o ciclo
  `cmvrhwa1e0002x7g1r8d2m5yw`, slug `adultos-2026-11-29`, início 29/11/2026,
  domingo, sem exceções, 13 lições até 21/02/2027, período **Novembro de 2026 a
  fevereiro de 2027**; `/api/ebd/cycles`, busca, PDF, `noindex` e sitemap foram
  verificados. Roteiro da E5 em
  [planos/E5_HOMOLOGACAO.md](planos/E5_HOMOLOGACAO.md). A extração das 13 lições é
  reproduzível por `scripts/ebd/extract-quarter.py`; o PDF e o JSON não são
  versionados. `/ebd` nasce com `noindex` em meta/header e fora do sitemap. A
  Rev. 3 da proveniência editorial foi implementada e publicada em 27/10/2026
  (PR [#25](https://github.com/vulmarjunior/siteibopvh/pull/25), squash
  `7695173`), com CI verde e smoke de produção aprovado. A edição órfã
  **2026/4/Adultos** (`cmvqucvhr00008o0q1h8ikx7v`) e o PDF do bucket foram
  removidos pelo responsável em 27/10/2026; a questão e as evidências estão em
  [planos/E5_PROVENIENCIA_EDITORIAL.md](planos/E5_PROVENIENCIA_EDITORIAL.md) §17.
  Plano em [planos/PLANO_EBD_DIGITAL.md](planos/PLANO_EBD_DIGITAL.md),
  diagnóstico em [planos/E1_DIAGNOSTICO_EXTRACAO.md](planos/E1_DIAGNOSTICO_EXTRACAO.md),
  checklist da E2 em [planos/E2_CHECKLIST_WCAG.md](planos/E2_CHECKLIST_WCAG.md) e
  configuração de Storage em
  [planos/E4_STORAGE_SETUP.md](planos/E4_STORAGE_SETUP.md).
  **Decisões da proveniência tomadas em 27/10/2026 (Rev. 3):** a edição nasce
  do JSON; metadados editáveis antes do primeiro asset; período editorial
  generalizado depois da homologação, antes de links públicos; edição órfã
  removida por limpeza controlada; divergência exibida como nota informativa,
  sem bloquear. **As decisões 1, 2 e 5 estão implementadas e publicadas em
  27/10/2026 (PR #25, squash `7695173`; 211 testes, lint e build verdes; CI da
  `main` verde; smoke de produção aprovado). A decisão 4 (limpeza da órfã) foi
  concluída em 27/10/2026 e a E5 foi homologada com aceite do responsável. A E6
  foi publicada no mesmo dia com o ciclo `adultos-2026-11-29`.** Próximo passo:
  decisão 3 — generalização do período editorial, antes de remover o `noindex`
  ou compartilhar links públicos. Detalhes em
  [planos/E5_PROVENIENCIA_EDITORIAL.md](planos/E5_PROVENIENCIA_EDITORIAL.md) §17.
  O plano da E7 está aprovado em 28/10/2026 e ainda não implementado:
  [planos/E7_PERIODO_EDITORIAL.md](planos/E7_PERIODO_EDITORIAL.md).

## Concluídas

- **2026-11-24 — RLS nas tabelas públicas expostas ao PostgREST.**
  Os advisors do Supabase apontavam `RLS Disabled in Public` em
  `PrayerSentinel`; a mesma falha existia em `PrayerHandover`, `PrayerTopic`,
  `PrayerPraise`, `ChurchPastorate` e `ChurchHistoryItem`. A causa foi o
  auto-schema de runtime, que criava as tabelas sem `ENABLE ROW LEVEL
  SECURITY`. As seis tabelas foram protegidas com RLS sem políticas (o Prisma
  acessa como dono) e o runtime/cron passaram a aplicar a proteção de forma
  idempotente. Migrations `20261124120000_enable_rls_prayer_tables` e
  `20261124130000_enable_rls_church_tables` espelhadas em `prisma/migrations/`
  e `supabase/migrations/`. Produção corrigida em 24/11/2026 pelo SQL Editor;
  PR [#26](https://github.com/vulmarjunior/siteibopvh/pull/26) mergeado em
  squash (`6c05b87`), CI verde e deploy Vercel Production concluído. Detalhes
  em [CHANGELOG.md](CHANGELOG.md) e [CONTINUIDADE.md](CONTINUIDADE.md).

- **2026-10-25 → decidida em 2026-10-27 — Migração do portal para a VPS
  (Coolify).** Decidido manter **Vercel + Supabase** (opção A do comparativo
  [AVALIACAO_MIGRACAO_VPS.md](AVALIACAO_MIGRACAO_VPS.md)). Reavaliar o Vercel
  Pro se o teto de 12 funções virar bloqueio real; migração para a VPS somente
  como projeto separado, após segurança, backups com restauração testada, LGPD
  e rollback. Não é pré-requisito do EBD Digital.
