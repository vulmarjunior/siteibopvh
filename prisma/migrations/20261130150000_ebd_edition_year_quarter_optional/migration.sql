-- E7.2 — ano/trimestre opcionais na edição (2026-11-30)
--
-- Permite edições identificadas apenas por `editorialPeriod`. Não altera os
-- valores existentes: a edição 1T2022 continua com year = 2022 e quarter = 1.
-- O índice composto antigo é preservado; a identidade nova é o slug.

ALTER TABLE "EbdEdition" ALTER COLUMN "year" DROP NOT NULL;
ALTER TABLE "EbdEdition" ALTER COLUMN "quarter" DROP NOT NULL;
