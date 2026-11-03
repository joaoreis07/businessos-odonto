import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/shared/lib/prisma";
import { assertTenantId } from "@/shared/lib/tenant";

export type ProcedureCatalogRow = {
  id: string;
  code: string;
  name: string;
  category: string | null;
  defaultPrice: string;
  active: boolean;
};

const dec = (value: number | string) => new Prisma.Decimal(value);

export async function listProcedureCatalogSettings(companyId: string): Promise<ProcedureCatalogRow[]> {
  assertTenantId(companyId);
  const rows = await prisma.procedureCatalog.findMany({
    where: { companyId, deletedAt: null },
    orderBy: [{ active: "desc" }, { name: "asc" }],
    select: {
      id: true,
      code: true,
      name: true,
      category: true,
      defaultPrice: true,
      active: true,
    },
  });
  return rows.map((r) => ({
    id: r.id,
    code: r.code,
    name: r.name,
    category: r.category,
    defaultPrice: r.defaultPrice.toFixed(2),
    active: r.active,
  }));
}

export async function upsertProcedureCatalogItem(
  companyId: string,
  userId: string,
  input: {
    id?: string;
    code: string;
    name: string;
    category?: string | null;
    defaultPrice: number;
    active: boolean;
  },
) {
  assertTenantId(companyId);
  const code = input.code.trim();
  const name = input.name.trim();
  if (code.length < 1 || name.length < 2) {
    throw new Error("Código e nome são obrigatórios");
  }

  if (input.id) {
    const existing = await prisma.procedureCatalog.findFirst({
      where: { id: input.id, companyId, deletedAt: null },
    });
    if (!existing) throw new Error("Procedimento não encontrado");
    await prisma.procedureCatalog.update({
      where: { id: input.id },
      data: {
        code,
        name,
        category: input.category?.trim() || null,
        defaultPrice: dec(input.defaultPrice),
        active: input.active,
      },
    });
  } else {
    await prisma.procedureCatalog.create({
      data: {
        companyId,
        code,
        name,
        category: input.category?.trim() || null,
        defaultPrice: dec(input.defaultPrice),
        active: input.active,
      },
    });
  }

  await prisma.auditLog.create({
    data: {
      companyId,
      userId,
      module: "settings",
      action: input.id ? "procedure_catalog_update" : "procedure_catalog_create",
      entity: "ProcedureCatalog",
      entityId: input.id ?? companyId,
    },
  });
  revalidatePath("/app/settings");
}
