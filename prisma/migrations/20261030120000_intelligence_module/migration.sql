-- CreateEnum
CREATE TYPE "IntelligenceCategory" AS ENUM ('LONG_ABSENCE', 'COMMERCIAL_OPPORTUNITY', 'BUDGET_NO_RESPONSE', 'NO_NEXT_APPOINTMENT', 'MISSED_OR_CANCELED', 'FINANCE_OVERDUE', 'NEEDS_CONTACT');

-- CreateEnum
CREATE TYPE "IntelligenceOpportunityStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'RESOLVED', 'DISMISSED');

-- AlterTable
ALTER TABLE "CompanySettings" ADD COLUMN "patientRecallDays" INTEGER NOT NULL DEFAULT 180;

-- CreateTable
CREATE TABLE "IntelligenceOpportunityDisposition" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "dedupeKey" TEXT NOT NULL,
    "category" "IntelligenceCategory" NOT NULL,
    "status" "IntelligenceOpportunityStatus" NOT NULL DEFAULT 'PENDING',
    "patientId" TEXT,
    "note" TEXT,
    "createdById" TEXT,
    "updatedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IntelligenceOpportunityDisposition_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "IntelligenceOpportunityDisposition_companyId_category_status_idx" ON "IntelligenceOpportunityDisposition"("companyId", "category", "status");

-- CreateIndex
CREATE INDEX "IntelligenceOpportunityDisposition_patientId_idx" ON "IntelligenceOpportunityDisposition"("patientId");

-- CreateIndex
CREATE UNIQUE INDEX "IntelligenceOpportunityDisposition_companyId_dedupeKey_key" ON "IntelligenceOpportunityDisposition"("companyId", "dedupeKey");

-- AddForeignKey
ALTER TABLE "IntelligenceOpportunityDisposition" ADD CONSTRAINT "IntelligenceOpportunityDisposition_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IntelligenceOpportunityDisposition" ADD CONSTRAINT "IntelligenceOpportunityDisposition_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IntelligenceOpportunityDisposition" ADD CONSTRAINT "IntelligenceOpportunityDisposition_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IntelligenceOpportunityDisposition" ADD CONSTRAINT "IntelligenceOpportunityDisposition_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
