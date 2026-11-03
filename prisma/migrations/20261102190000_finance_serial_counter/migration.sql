-- CreateTable
CREATE TABLE "FinanceSerialCounter" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "value" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FinanceSerialCounter_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FinanceSerialCounter_companyId_kind_year_key" ON "FinanceSerialCounter"("companyId", "kind", "year");

-- CreateIndex
CREATE INDEX "FinanceSerialCounter_companyId_kind_idx" ON "FinanceSerialCounter"("companyId", "kind");

-- AddForeignKey
ALTER TABLE "FinanceSerialCounter" ADD CONSTRAINT "FinanceSerialCounter_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Backfill RECEIVABLE counters from existing codes (REC-YYYY-NNNN)
INSERT INTO "FinanceSerialCounter" ("id", "companyId", "kind", "year", "value", "updatedAt")
SELECT
    md5(s."companyId" || ':RECEIVABLE:' || s.year::text),
    s."companyId",
    'RECEIVABLE',
    s.year,
    s.max_seq,
    NOW()
FROM (
    SELECT
        r."companyId",
        (regexp_match(r.code, '^REC-([0-9]{4})-([0-9]+)$'))[1]::int AS year,
        MAX((regexp_match(r.code, '^REC-([0-9]{4})-([0-9]+)$'))[2]::int) AS max_seq
    FROM "Receivable" r
    WHERE r.code ~ '^REC-[0-9]{4}-[0-9]+$'
    GROUP BY r."companyId", (regexp_match(r.code, '^REC-([0-9]{4})-([0-9]+)$'))[1]::int
) s
ON CONFLICT ("companyId", "kind", "year") DO UPDATE
SET "value" = GREATEST("FinanceSerialCounter"."value", EXCLUDED."value"),
    "updatedAt" = NOW();

-- Backfill PAYABLE counters from existing codes (PAG-YYYY-NNNN)
INSERT INTO "FinanceSerialCounter" ("id", "companyId", "kind", "year", "value", "updatedAt")
SELECT
    md5(s."companyId" || ':PAYABLE:' || s.year::text),
    s."companyId",
    'PAYABLE',
    s.year,
    s.max_seq,
    NOW()
FROM (
    SELECT
        p."companyId",
        (regexp_match(p.code, '^PAG-([0-9]{4})-([0-9]+)$'))[1]::int AS year,
        MAX((regexp_match(p.code, '^PAG-([0-9]{4})-([0-9]+)$'))[2]::int) AS max_seq
    FROM "Payable" p
    WHERE p.code ~ '^PAG-[0-9]{4}-[0-9]+$'
    GROUP BY p."companyId", (regexp_match(p.code, '^PAG-([0-9]{4})-([0-9]+)$'))[1]::int
) s
ON CONFLICT ("companyId", "kind", "year") DO UPDATE
SET "value" = GREATEST("FinanceSerialCounter"."value", EXCLUDED."value"),
    "updatedAt" = NOW();
