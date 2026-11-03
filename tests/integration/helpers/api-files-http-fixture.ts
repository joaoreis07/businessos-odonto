import { prisma } from "@/shared/lib/prisma";
import { uploadPatientAttachment } from "@/modules/clinical-records/services/clinical-record.service";
import {
  createPhotoIsolationFixture,
  destroyPhotoIsolationFixture,
  minimalJpegBuffer,
  type PhotoIsolationFixture,
} from "./photo-isolation-fixtures";

export type ApiFilesHttpFixture = {
  ownAttachmentId: string;
  foreignAttachmentId: string;
  sameOrgOtherPatientAttachmentId: string | null;
  isolation: PhotoIsolationFixture;
};

export async function createApiFilesHttpFixture(): Promise<ApiFilesHttpFixture> {
  const seedAdmin = await prisma.user.findFirst({
    where: { email: "admin@odonto.demo", deletedAt: null },
    include: { memberships: { where: { deletedAt: null }, take: 1 } },
  });
  if (!seedAdmin?.memberships[0]) {
    throw new Error("Usuário seed admin@odonto.demo não encontrado. Execute `pnpm db:seed`.");
  }
  const companyId = seedAdmin.memberships[0].companyId;

  const patientA = await prisma.patient.findFirst({
    where: { companyId, deletedAt: null, name: { contains: "Zenildo", mode: "insensitive" } },
  });
  if (!patientA) throw new Error("Paciente seed Zenildo não encontrado.");

  const patientB = await prisma.patient.findFirst({
    where: { companyId, deletedAt: null, id: { not: patientA.id } },
  });

  const own = await uploadPatientAttachment(companyId, seedAdmin.id, {
    patientId: patientA.id,
    type: "OTHER",
    category: "photo",
    title: "HTTP teste próprio",
    fileName: "http-own.jpg",
    contentType: "image/jpeg",
    data: minimalJpegBuffer(),
  });

  let sameOrgOtherPatientAttachmentId: string | null = null;
  if (patientB) {
    const other = await uploadPatientAttachment(companyId, seedAdmin.id, {
      patientId: patientB.id,
      type: "OTHER",
      category: "photo",
      title: "HTTP outro paciente mesma org",
      fileName: "http-other-patient.jpg",
      contentType: "image/jpeg",
      data: minimalJpegBuffer(),
    });
    sameOrgOtherPatientAttachmentId = other.id;
  }

  const isolation = await createPhotoIsolationFixture("http-files");
  const foreign = await uploadPatientAttachment(isolation.companyB.id, isolation.userB.id, {
    patientId: isolation.patientB1.id,
    type: "OTHER",
    category: "photo",
    title: "HTTP tenant B",
    fileName: "http-foreign.jpg",
    contentType: "image/jpeg",
    data: minimalJpegBuffer(),
  });

  return {
    ownAttachmentId: own.id,
    foreignAttachmentId: foreign.id,
    sameOrgOtherPatientAttachmentId,
    isolation,
  };
}

export async function destroyApiFilesHttpFixture(f: ApiFilesHttpFixture): Promise<void> {
  const ids = [
    f.ownAttachmentId,
    f.foreignAttachmentId,
    f.sameOrgOtherPatientAttachmentId,
  ].filter((id): id is string => Boolean(id));
  if (ids.length) {
    await prisma.clinicalAttachment.deleteMany({ where: { id: { in: ids } } });
  }
  await destroyPhotoIsolationFixture(f.isolation);
}
