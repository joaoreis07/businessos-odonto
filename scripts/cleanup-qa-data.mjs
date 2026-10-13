/**
 * Limpeza local explícita dos dados de QA das etapas 25.1–25.5.
 *
 * NÃO executa nada por padrão (dry-run).
 * NÃO toca em Clinic+ Odonto Demo.
 * Recusa NODE_ENV=production e DATABASE_URL que não seja local.
 *
 * Dry-run:
 *   node scripts/cleanup-qa-data.mjs
 *
 * Aplicar (somente depois de revisar o dry-run):
 *   CONFIRM_QA_CLEANUP=ETAPA-25 node scripts/cleanup-qa-data.mjs
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const QA_COMPANY_NAMES = [
  "Clínica Etapa 251",
  "Clínica Etapa 253 A",
  "Clínica Etapa 253 B",
  "Clínica Etapa 254",
];

const QA_EMAIL_PREFIXES = ["etapa251", "etapa253", "etapa254"];
const DEMO_NAME = "Clinic+ Odonto Demo";
const CONFIRM_TOKEN = "ETAPA-25";

function isLocalDatabaseUrl(url) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1" ||
      parsed.hostname === "::1"
    );
  } catch {
    return /localhost|127\.0\.0\.1/.test(url);
  }
}

function isQaEmail(email) {
  const value = email.toLowerCase();
  return QA_EMAIL_PREFIXES.some((prefix) => value.includes(prefix));
}

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Recusado: NODE_ENV=production.");
  }
  if (!isLocalDatabaseUrl(process.env.DATABASE_URL ?? "")) {
    throw new Error("Recusado: DATABASE_URL não aponta para localhost.");
  }

  const apply = process.env.CONFIRM_QA_CLEANUP === CONFIRM_TOKEN;

  const companies = await prisma.company.findMany({
    where: { name: { in: QA_COMPANY_NAMES } },
    select: {
      id: true,
      name: true,
      deletedAt: true,
      patients: { select: { id: true, name: true, createdAt: true, deletedAt: true } },
      professionals: { select: { id: true, name: true } },
      appointments: { select: { id: true } },
      memberships: {
        select: {
          id: true,
          role: true,
          user: { select: { id: true, email: true, name: true } },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  if (companies.some((company) => company.name === DEMO_NAME)) {
    throw new Error("Abortado: o conjunto inclui a clínica demo.");
  }

  const qaUsers = await prisma.user.findMany({
    where: {
      OR: QA_EMAIL_PREFIXES.map((prefix) => ({
        email: { contains: prefix, mode: "insensitive" },
      })),
    },
    select: {
      id: true,
      email: true,
      name: true,
      memberships: {
        select: { company: { select: { id: true, name: true } } },
      },
    },
  });

  const companyIds = new Set(companies.map((company) => company.id));
  const usersToDelete = qaUsers.filter((user) =>
    isQaEmail(user.email) &&
    user.memberships.every(
      (membership) => !membership.company || companyIds.has(membership.company.id),
    ),
  );

  const plan = {
    apply,
    companies: companies.map((company) => ({
      id: company.id,
      name: company.name,
      deletedAt: company.deletedAt,
      patients: company.patients.map((patient) => ({
        id: patient.id,
        name: patient.name,
        createdAt: patient.createdAt,
      })),
      professionals: company.professionals.map((professional) => professional.name),
      appointments: company.appointments.length,
      memberships: company.memberships.map(
        (membership) => `${membership.role} ${membership.user.email}`,
      ),
    })),
    users: usersToDelete.map((user) => ({
      email: user.email,
      name: user.name,
      memberships: user.memberships.map((membership) => membership.company?.name ?? "(órfão)"),
    })),
  };

  console.log(JSON.stringify(plan, null, 2));

  if (!apply) {
    console.log(
      `\nDry-run. Para aplicar: CONFIRM_QA_CLEANUP=${CONFIRM_TOKEN} node scripts/cleanup-qa-data.mjs`,
    );
    return;
  }

  await prisma.$transaction(async (tx) => {
    if (companyIds.size > 0) {
      await tx.company.deleteMany({ where: { id: { in: [...companyIds] } } });
    }
    const userIds = usersToDelete.map((user) => user.id);
    if (userIds.length > 0) {
      await tx.user.deleteMany({ where: { id: { in: userIds } } });
    }
  });

  console.log(
    `\nRemovidas ${companies.length} clínicas QA e ${usersToDelete.length} usuários QA.`,
  );
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
