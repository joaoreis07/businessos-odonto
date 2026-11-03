import { revalidatePath } from "next/cache";
import { prisma } from "@/shared/lib/prisma";
import { assertTenantId } from "@/shared/lib/tenant";
import { normalizePhotoFolderName } from "../utils/patient-photo.utils";

export type PatientPhotoFolderDTO = {
  id: string;
  name: string;
  photoCount: number;
  createdAt: string;
};

async function assertPatient(companyId: string, patientId: string) {
  const patient = await prisma.patient.findFirst({
    where: { id: patientId, companyId, deletedAt: null },
    select: { id: true },
  });
  if (!patient) throw new Error("Paciente não encontrado");
}

export async function listPatientPhotoFolders(
  companyId: string,
  patientId: string,
): Promise<PatientPhotoFolderDTO[]> {
  assertTenantId(companyId);
  await assertPatient(companyId, patientId);

  const folders = await prisma.patientPhotoFolder.findMany({
    where: { companyId, patientId, deletedAt: null },
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: {
          attachments: {
            where: { deletedAt: null, category: "photo" },
          },
        },
      },
    },
  });

  return folders.map((folder) => ({
    id: folder.id,
    name: folder.name,
    photoCount: folder._count.attachments,
    createdAt: folder.createdAt.toISOString(),
  }));
}

export async function createPatientPhotoFolder(
  companyId: string,
  userId: string,
  patientId: string,
  rawName: string,
): Promise<PatientPhotoFolderDTO> {
  assertTenantId(companyId);
  await assertPatient(companyId, patientId);
  const name = normalizePhotoFolderName(rawName);
  if (!name) throw new Error("Informe o nome da pasta.");
  if (name.length > 120) throw new Error("O nome da pasta deve ter no máximo 120 caracteres.");

  const duplicate = await prisma.patientPhotoFolder.findFirst({
    where: { companyId, patientId, name, deletedAt: null },
    select: { id: true },
  });
  if (duplicate) throw new Error("Já existe uma pasta com esse nome.");

  const folder = await prisma.patientPhotoFolder.create({
    data: { companyId, patientId, name, createdById: userId },
  });

  revalidatePath(`/app/patients/${patientId}`);
  return { id: folder.id, name: folder.name, photoCount: 0, createdAt: folder.createdAt.toISOString() };
}

export async function assertPhotoFolderForPatient(
  companyId: string,
  patientId: string,
  photoFolderId: string,
) {
  const folder = await prisma.patientPhotoFolder.findFirst({
    where: { id: photoFolderId, companyId, patientId, deletedAt: null },
    select: { id: true },
  });
  if (!folder) throw new Error("Pasta não encontrada para este paciente.");
  return folder.id;
}
