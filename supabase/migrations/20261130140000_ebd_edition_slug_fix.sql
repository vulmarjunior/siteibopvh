-- Correção do backfill da E7.1 — slug da edição (2026-11-30)
--
-- O backfill original aplicava lower() depois do regexp_replace, então a
-- primeira letra maiúscula da turma era tratada como separador:
--   "Adultos" -> "-dultos" -> "2022-1t-dultos"
-- Esta migration refaz o slug com a mesma ordem de `slugify`:
--   translate -> lower -> regexp_replace -> trim.
--
-- É idempotente: só atualiza linhas cujo slug difere do valor correto.
-- Não altera lições, ciclos, PDFs nem quaisquer outras colunas.

WITH corrected AS (
  SELECT
    "id",
    "year"::text || '-' || "quarter"::text || 't-' ||
      COALESCE(
        NULLIF(
          trim(both '-' from regexp_replace(
            lower(translate(
              "className",
              'ÁÀÂÃÄáàâãäÉÈÊËéèêëÍÌÎÏíìîïÓÒÔÕÖóòôõöÚÙÛÜúùûüÇçÑñ',
              'AAAAAaaaaaEEEEeeeeIIIIiiiiOOOOOoooooUUUUuuuuCcNn'
            )),
            '[^a-z0-9]+',
            '-',
            'g'
          )),
          ''
        ),
        'turma'
      ) AS "slug"
  FROM "EbdEdition"
  WHERE "year" IS NOT NULL AND "quarter" IS NOT NULL
)
UPDATE "EbdEdition" AS edition
SET "slug" = corrected."slug"
FROM corrected
WHERE edition."id" = corrected."id"
  AND edition."slug" IS DISTINCT FROM corrected."slug";
