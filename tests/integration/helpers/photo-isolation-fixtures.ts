import type { Company, Patient, User } from "@prisma/client";
import { prisma } from "@/shared/lib/prisma";

export type PhotoIsolationFixture = {
  tag: string;
  companyA: Company;
  companyB: Company;
  userA: User;
  userB: User;
  patientA1: Patient;
  patientA2: Patient;
  patientB1: Patient;
};

export async function createPhotoIsolationFixture(tag: string): Promise<PhotoIsolationFixture> {
  const suffix = `${tag}-${Date.now()}`;
  const companyA = await prisma.company.create({
    data: { name: `ISO-A-${suffix}` },
  });
  const companyB = await prisma.company.create({
    data: { name: `ISO-B-${suffix}` },
  });

  const userA = await prisma.user.create({
    data: {
      email: `iso-a-${suffix}@test.local`,
      name: "Usuário ISO A",
      memberships: { create: { companyId: companyA.id, role: "ADMIN" } },
    },
  });
  const userB = await prisma.user.create({
    data: {
      email: `iso-b-${suffix}@test.local`,
      name: "Usuário ISO B",
      memberships: { create: { companyId: companyB.id, role: "ADMIN" } },
    },
  });

  const patientA1 = await prisma.patient.create({
    data: { companyId: companyA.id, name: `Paciente A1 ${suffix}` },
  });
  const patientA2 = await prisma.patient.create({
    data: { companyId: companyA.id, name: `Paciente A2 ${suffix}` },
  });
  const patientB1 = await prisma.patient.create({
    data: { companyId: companyB.id, name: `Paciente B1 ${suffix}` },
  });

  return { tag: suffix, companyA, companyB, userA, userB, patientA1, patientA2, patientB1 };
}

export async function destroyPhotoIsolationFixture(f: PhotoIsolationFixture): Promise<void> {
  const companyIds = [f.companyA.id, f.companyB.id];
  const patientIds = [f.patientA1.id, f.patientA2.id, f.patientB1.id];

  await prisma.clinicalAttachment.deleteMany({
    where: { OR: [{ companyId: { in: companyIds } }, { patientId: { in: patientIds } }] },
  });
  await prisma.patientPhotoFolder.deleteMany({
    where: { OR: [{ companyId: { in: companyIds } }, { patientId: { in: patientIds } }] },
  });
  await prisma.auditLog.deleteMany({ where: { companyId: { in: companyIds } } });
  await prisma.patient.deleteMany({ where: { id: { in: patientIds } } });
  await prisma.membership.deleteMany({
    where: { userId: { in: [f.userA.id, f.userB.id] } },
  });
  await prisma.user.deleteMany({ where: { id: { in: [f.userA.id, f.userB.id] } } });
  await prisma.company.deleteMany({ where: { id: { in: companyIds } } });
}

/** JPEG mínimo válido (1×1). */
export function minimalJpegBuffer(): Buffer {
  return Buffer.from(
    "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwAA8A/9k=",
    "base64",
  );
}
