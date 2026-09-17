import bcrypt from "bcryptjs";
import { prisma } from "@/shared/lib/prisma";
import type { RegisterInput } from "../schemas/auth.schemas";

const SALT_ROUNDS = 12;

const DEFAULT_PROCEDURES = [
  ["AVALIACAO", "Avaliação", "Diagnóstico", 120],
  ["LIMPEZA", "Limpeza", "Prevenção", 150],
  ["PROFILAXIA", "Profilaxia", "Prevenção", 150],
  ["RESTORACAO", "Restauração", "Dentística", 250],
  ["EXTRACAO", "Extração", "Cirurgia", 350],
  ["CANAL", "Canal", "Endodontia", 1200],
  ["COROA", "Coroa", "Prótese", 1800],
  ["IMPLANTE", "Implante", "Implantodontia", 3500],
  ["CLAREAMENTO", "Clareamento", "Estética", 900],
  ["FLUOR", "Fluorterapia", "Prevenção", 90],
] as const;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function getPrimaryMembership(userId: string) {
  return prisma.membership.findFirst({
    where: { userId, deletedAt: null, company: { deletedAt: null } },
    orderBy: { createdAt: "asc" },
  });
}

export async function registerClinic(input: RegisterInput) {
  const email = input.email.toLowerCase();
  const existing = await prisma.user.findFirst({
    where: { email, deletedAt: null },
  });
  if (existing) {
    throw new Error("Este e-mail já está em uso");
  }

  const passwordHash = await hashPassword(input.password);

  return prisma.$transaction(async (tx) => {
    const company = await tx.company.create({
      data: {
        name: input.companyName,
        settings: { create: {} },
        featureFlags: {
          create: [
            { feature: "agenda", enabled: true },
            { feature: "patients", enabled: true },
            { feature: "odontogram", enabled: true },
            { feature: "treatments", enabled: true },
            { feature: "budgets", enabled: true },
            { feature: "finance", enabled: true },
            { feature: "documents", enabled: true },
            { feature: "clinical_records", enabled: true },
            // Relatórios já aparece na navegação (ignoreFeatureFlag). A flag true alinha o cadastro à landing.
            { feature: "inventory", enabled: false },
            { feature: "admin", enabled: true },
          ],
        },
      },
    });

    const user = await tx.user.create({
      data: {
        name: input.name,
        email,
        passwordHash,
        emailVerified: new Date(),
        memberships: {
          create: {
            companyId: company.id,
            role: "ADMIN",
          },
        },
      },
    });

    await tx.procedureCatalog.createMany({
      data: DEFAULT_PROCEDURES.map(([code, name, category, defaultPrice]) => ({
        companyId: company.id,
        code,
        name,
        category,
        defaultPrice,
      })),
    });

    const procedures = await tx.procedureCatalog.findMany({
      where: { companyId: company.id, deletedAt: null },
      select: { id: true, defaultPrice: true },
    });

    const priceTable = await tx.priceTable.create({
      data: {
        companyId: company.id,
        name: "Particular",
        description: "Tabela padrão da clínica",
        active: true,
        isDefault: true,
      },
    });

    if (procedures.length > 0) {
      await tx.priceTableItem.createMany({
        data: procedures.map((procedure) => ({
          companyId: company.id,
          priceTableId: priceTable.id,
          procedureId: procedure.id,
          unitPrice: procedure.defaultPrice,
        })),
      });
    }

    return { user, company };
  });
}
