-- CreateTable
CREATE TABLE "PatientPhotoFolder" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "PatientPhotoFolder_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "ClinicalAttachment" ADD COLUMN "photoFolderId" TEXT;

-- CreateIndex
CREATE INDEX "PatientPhotoFolder_companyId_patientId_deletedAt_idx" ON "PatientPhotoFolder"("companyId", "patientId", "deletedAt");

-- CreateIndex
CREATE INDEX "ClinicalAttachment_companyId_patientId_photoFolderId_deletedAt_idx" ON "ClinicalAttachment"("companyId", "patientId", "photoFolderId", "deletedAt");

-- CreateIndex
CREATE INDEX "ClinicalAttachment_photoFolderId_idx" ON "ClinicalAttachment"("photoFolderId");

-- AddForeignKey
ALTER TABLE "PatientPhotoFolder" ADD CONSTRAINT "PatientPhotoFolder_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientPhotoFolder" ADD CONSTRAINT "PatientPhotoFolder_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientPhotoFolder" ADD CONSTRAINT "PatientPhotoFolder_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClinicalAttachment" ADD CONSTRAINT "ClinicalAttachment_photoFolderId_fkey" FOREIGN KEY ("photoFolderId") REFERENCES "PatientPhotoFolder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
