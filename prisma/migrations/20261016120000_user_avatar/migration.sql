-- Avatar e gênero do usuário. As duas colunas nascem nulas: nenhum registro existente muda de valor.
ALTER TABLE "User" ADD COLUMN "avatarUrl" TEXT;
ALTER TABLE "User" ADD COLUMN "gender" "PatientGender";
