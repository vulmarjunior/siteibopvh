-- E7.1 — slug persistido e período editorial da edição (2026-11-30)
--
-- Roda depois de 20261130120000_ebd_schema_idempotente. Não apaga tabelas nem
-- dados. O backfill reproduz `editionSlugFor` (`ano-Nt-turma`) para as edições
-- existentes; a criação nova passa a gravar o slug na aplicação.
--
-- Conferência antes de aplicar:
--   SELECT count(*) FROM "EbdEdition";
--   SELECT id, publisher, year, quarter, "className" FROM "EbdEdition";

ALTER TABLE "EbdEdition" ADD COLUMN IF NOT EXISTS "slug" TEXT;
ALTER TABLE "EbdEdition" ADD COLUMN IF NOT EXISTS "editorialPeriod" TEXT;

UPDATE "EbdEdition"
SET "slug" = "year"::text || '-' || "quarter"::text || 't-' ||
  COALESCE(
    NULLIF(
      trim(both '-' from lower(regexp_replace(
        translate(
          "className",
          'ÁÀÂÃÄáàâãäÉÈÊËéèêëÍÌÎÏíìîïÓÒÔÕÖóòôõöÚÙÛÜúùûüÇçÑñ',
          'AAAAAaaaaaEEEEeeeeIIIIiiiiOOOOOoooooUUUUuuuuCcNn'
        ),
        '[^a-z0-9]+',
        '-',
        'g'
      ))),
      ''
    ),
    'turma'
  )
WHERE "slug" IS NULL;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM "EbdEdition" WHERE "slug" IS NULL) THEN
    RAISE EXCEPTION 'E7.1: há edição sem slug; o backfill não pode concluir.';
  END IF;
  IF EXISTS (
    SELECT 1 FROM "EbdEdition" GROUP BY "slug" HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'E7.1: há slugs duplicados; corrija antes de criar o índice único.';
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS "EbdEdition_slug_key" ON "EbdEdition"("slug");
ALTER TABLE "EbdEdition" ALTER COLUMN "slug" SET NOT NULL;
