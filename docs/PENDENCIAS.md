# Pendências

Fonte oficial das pendências deste projeto.

## Em aberto

_Nenhuma pendência aberta._

## Concluídas

- **2026-11-30 — EBD Digital: E7 homologada e módulo concluído.**
  E5 homologada e E6 publicada em 27/10/2026; E7.1–E7.4 publicadas em 30/11/2026
  (PRs #28–#30), com JSON 1.1, período editorial, ano/trimestre anuláveis, PDF
  por slug e UI. A 1T2022, as 13 lições, o ciclo `adultos-2026-11-29` e o PDF foram
  preservados. `/ebd` continua `noindex`; a abertura pública é decisão separada.
  Histórico em [CONTINUIDADE.md](CONTINUIDADE.md) e
  [planos/E7_PERIODO_EDITORIAL.md](planos/E7_PERIODO_EDITORIAL.md).

- **2026-11-30 — EBD Digital: performance do portal homologada.**
  Correção do PR [#27](https://github.com/vulmarjunior/siteibopvh/pull/27) (squash `b817378`) homologada pelo responsável em 30/11/2026. Medições em produção: `/api/ebd/cycles` em **2,53 s** no primeiro acesso (antes 24,2 s) e **0,28 s** com `X-Vercel-Cache: HIT`; lição em **2,09 s** no primeiro acesso e **0,14 s** com HIT; `/ebd` com HIT; função em `gru1::gru1`. O schema passou a ser mantido pela migration idempotente `20261130120000_ebd_schema_idempotente`; o bootstrap manual é `npm run db:ensure-ebd`. Diagnóstico e medições em [DIAGNOSTICO_PERFORMANCE_EBD.md](DIAGNOSTICO_PERFORMANCE_EBD.md).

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
