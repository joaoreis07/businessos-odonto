import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const password = process.env.QA_PASSWORD;
if (!password || password.length < 8) {
  throw new Error("Defina QA_PASSWORD (mínimo 8 caracteres).");
}
function isLocalDatabaseUrl(url) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1" || parsed.hostname === "::1";
  } catch {
    return /localhost|127\.0\.0\.1/.test(url);
  }
}

if (process.env.NODE_ENV === "production") {
  throw new Error("Recusado: NODE_ENV=production.");
}
if (!isLocalDatabaseUrl(process.env.DATABASE_URL ?? "")) {
  throw new Error("Recusado: DATABASE_URL não aponta para localhost.");
}

const company = await prisma.company.findFirst({
  where: { name: "Clínica Etapa 254", deletedAt: null },
});
if (!company) throw new Error("Clínica Etapa 254 não encontrada.");

const passwordHash = await bcrypt.hash(password, 12);
const specs = [
  { email: "etapa254-manager@teste.local", name: "Gestora Paula", role: "MANAGER" },
  { email: "etapa254-employee@teste.local", name: "Colaborador Paula", role: "EMPLOYEE" },
];

for (const spec of specs) {
  const user = await prisma.user.upsert({
    where: { email: spec.email },
    update: { passwordHash, name: spec.name, deletedAt: null },
    create: {
      email: spec.email,
      name: spec.name,
      passwordHash,
      emailVerified: new Date(),
    },
  });
  await prisma.membership.upsert({
    where: { userId_companyId: { userId: user.id, companyId: company.id } },
    update: { role: spec.role, deletedAt: null },
    create: { userId: user.id, companyId: company.id, role: spec.role },
  });
  console.log(spec.role, spec.email);
}

await prisma.$disconnect();
