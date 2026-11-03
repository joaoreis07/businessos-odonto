-- Configurações: líder autorizado, agenda e recall já existente
ALTER TABLE "Membership" ADD COLUMN IF NOT EXISTS "canManageAccess" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "CompanySettings" ADD COLUMN IF NOT EXISTS "agendaStartHour" INTEGER NOT NULL DEFAULT 7;
ALTER TABLE "CompanySettings" ADD COLUMN IF NOT EXISTS "agendaEndHour" INTEGER NOT NULL DEFAULT 20;
ALTER TABLE "CompanySettings" ADD COLUMN IF NOT EXISTS "workingDays" TEXT NOT NULL DEFAULT '1,2,3,4,5';
