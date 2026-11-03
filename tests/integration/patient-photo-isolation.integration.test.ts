import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  loadProjectEnv,
  isIntegrationDatabaseReachable,
  isLocalIntegrationDatabase,
} from "./helpers/load-env";
import {
  createPhotoIsolationFixture,
  destroyPhotoIsolationFixture,
  minimalJpegBuffer,
  type PhotoIsolationFixture,
} from "./helpers/photo-isolation-fixtures";

loadProjectEnv();

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

const sessionUser = vi.hoisted(() => ({
  id: "",
  name: "Action user",
  email: "action@test.local",
  companyId: "",
  role: "ADMIN" as const,
  emailVerified: null,
}));

vi.mock("@/shared/lib/session", () => ({
  requirePermission: vi.fn(async () => ({
    id: sessionUser.id,
    name: sessionUser.name,
    email: sessionUser.email,
    companyId: sessionUser.companyId,
    role: sessionUser.role,
    emailVerified: sessionUser.emailVerified,
  })),
}));

const runIntegration = isLocalIntegrationDatabase();
let integrationDbUp = false;

function requireFixture(f: PhotoIsolationFixture | undefined): PhotoIsolationFixture {
  if (!f) throw new Error("Fixture de integração não inicializada.");
  return f;
}

function jpegFile(name: string): File {
  const bytes = new Uint8Array(minimalJpegBuffer());
  return new File([bytes], name, { type: "image/jpeg" });
}

describe.runIf(runIntegration)("isolamento — pastas e fotos (integração Prisma)", () => {
  let fx: PhotoIsolationFixture | undefined;

  beforeAll(async () => {
    integrationDbUp = await isIntegrationDatabaseReachable();
    if (!integrationDbUp) return;
    fx = await createPhotoIsolationFixture("photo-iso");
  });

  afterAll(async () => {
    if (fx) await destroyPhotoIsolationFixture(fx);
    await import("@/shared/lib/prisma").then(({ prisma }) => prisma.$disconnect());
  });

  it("usuário autorizado lista pastas e envia foto no paciente correto", async (ctx) => {
    if (!integrationDbUp || !fx) ctx.skip();
    const f = requireFixture(fx);
    const { createPatientPhotoFolder, listPatientPhotoFolders } = await import(
      "@/modules/clinical-records/services/patient-photo-folder.service"
    );
    const { uploadPatientAttachment, listPatientAttachments } = await import(
      "@/modules/clinical-records/services/clinical-record.service"
    );

    const folder = await createPatientPhotoFolder(
      f.companyA.id,
      f.userA.id,
      f.patientA1.id,
      "Pré-operatório",
    );
    const folders = await listPatientPhotoFolders(f.companyA.id, f.patientA1.id);
    expect(folders.some((row) => row.id === folder.id)).toBe(true);

    const jpeg = minimalJpegBuffer();
    const uploaded = await uploadPatientAttachment(f.companyA.id, f.userA.id, {
      patientId: f.patientA1.id,
      type: "OTHER",
      category: "photo",
      title: "Foto teste",
      photoFolderId: folder.id,
      fileName: "test.jpg",
      contentType: "image/jpeg",
      data: jpeg,
    });

    expect(uploaded.photoFolderId).toBe(folder.id);
    expect(uploaded.category).toBe("photo");

    const listed = await listPatientAttachments(f.companyA.id, f.patientA1.id);
    expect(listed.some((row) => row.id === uploaded.id)).toBe(true);
  });

  it("rejeita pasta de outro paciente (mesma organização) no upload", async (ctx) => {
    if (!integrationDbUp || !fx) ctx.skip();
    const f = requireFixture(fx);
    const { createPatientPhotoFolder } = await import(
      "@/modules/clinical-records/services/patient-photo-folder.service"
    );
    const { uploadPatientAttachment } = await import(
      "@/modules/clinical-records/services/clinical-record.service"
    );

    const folderOnA2 = await createPatientPhotoFolder(
      f.companyA.id,
      f.userA.id,
      f.patientA2.id,
      "Pasta A2",
    );

    await expect(
      uploadPatientAttachment(f.companyA.id, f.userA.id, {
        patientId: f.patientA1.id,
        type: "OTHER",
        category: "photo",
        title: "Tentativa cruzada",
        photoFolderId: folderOnA2.id,
        fileName: "x.jpg",
        contentType: "image/jpeg",
        data: minimalJpegBuffer(),
      }),
    ).rejects.toThrow(/Pasta não encontrada/);
  });

  it("não lista pastas de paciente de outra organização", async (ctx) => {
    if (!integrationDbUp || !fx) ctx.skip();
    const f = requireFixture(fx);
    const { listPatientPhotoFolders } = await import(
      "@/modules/clinical-records/services/patient-photo-folder.service"
    );

    await expect(listPatientPhotoFolders(f.companyA.id, f.patientB1.id)).rejects.toThrow(
      /Paciente não encontrado/,
    );
  });

  it("não lê nem exclui anexo de outra organização", async (ctx) => {
    if (!integrationDbUp || !fx) ctx.skip();
    const f = requireFixture(fx);
    const { uploadPatientAttachment, getPatientAttachment, deleteAttachment } = await import(
      "@/modules/clinical-records/services/clinical-record.service"
    );

    const foreign = await uploadPatientAttachment(f.companyB.id, f.userB.id, {
      patientId: f.patientB1.id,
      type: "OTHER",
      category: "photo",
      title: "Foto B",
      fileName: "b.jpg",
      contentType: "image/jpeg",
      data: minimalJpegBuffer(),
    });

    await expect(getPatientAttachment(f.companyA.id, foreign.id)).rejects.toThrow(
      /Arquivo não encontrado/,
    );

    await expect(deleteAttachment(f.companyA.id, f.userA.id, foreign.id)).rejects.toThrow(
      /Arquivo não encontrado/,
    );

    const stillThere = await getPatientAttachment(f.companyB.id, foreign.id);
    expect(stillThere.id).toBe(foreign.id);
  });

  it("assertPhotoFolderForPatient falha com pasta adulterada de outro paciente", async (ctx) => {
    if (!integrationDbUp || !fx) ctx.skip();
    const f = requireFixture(fx);
    const { createPatientPhotoFolder, assertPhotoFolderForPatient } = await import(
      "@/modules/clinical-records/services/patient-photo-folder.service"
    );

    const folder = await createPatientPhotoFolder(
      f.companyA.id,
      f.userA.id,
      f.patientA2.id,
      "Somente A2",
    );

    await expect(
      assertPhotoFolderForPatient(f.companyA.id, f.patientA1.id, folder.id),
    ).rejects.toThrow(/Pasta não encontrada/);
  });

  it("mantém validação de categoria e MIME para pastas de fotos", async (ctx) => {
    if (!integrationDbUp || !fx) ctx.skip();
    const f = requireFixture(fx);
    const { createPatientPhotoFolder } = await import(
      "@/modules/clinical-records/services/patient-photo-folder.service"
    );
    const { uploadPatientAttachment } = await import(
      "@/modules/clinical-records/services/clinical-record.service"
    );

    const folder = await createPatientPhotoFolder(
      f.companyA.id,
      f.userA.id,
      f.patientA1.id,
      "Validação",
    );

    await expect(
      uploadPatientAttachment(f.companyA.id, f.userA.id, {
        patientId: f.patientA1.id,
        type: "DOCUMENT",
        category: "document",
        title: "PDF disfarçado",
        photoFolderId: folder.id,
        fileName: "doc.pdf",
        contentType: "application/pdf",
        data: Buffer.from("%PDF-1.4"),
      }),
    ).rejects.toThrow(/devem ser enviados como foto/);

    await expect(
      uploadPatientAttachment(f.companyA.id, f.userA.id, {
        patientId: f.patientA1.id,
        type: "OTHER",
        category: "photo",
        title: "GIF",
        photoFolderId: folder.id,
        fileName: "x.gif",
        contentType: "image/gif",
        data: Buffer.from("GIF89a"),
      }),
    ).rejects.toThrow(/JPEG, PNG ou WebP/);
  });
});

describe.runIf(runIntegration)("isolamento — server actions (RBAC + tenant da sessão)", () => {
  let fx: PhotoIsolationFixture | undefined;

  beforeAll(async () => {
    integrationDbUp = await isIntegrationDatabaseReachable();
    if (!integrationDbUp) return;
    fx = await createPhotoIsolationFixture("photo-act");
    sessionUser.id = fx.userA.id;
    sessionUser.companyId = fx.companyA.id;
  });

  afterAll(async () => {
    if (fx) await destroyPhotoIsolationFixture(fx);
  });

  it("listPatientAttachmentsAction só aceita paciente do tenant da sessão", async (ctx) => {
    if (!integrationDbUp || !fx) ctx.skip();
    const f = requireFixture(fx);
    const { listPatientAttachmentsAction } = await import(
      "@/modules/clinical-records/actions/clinical-record.actions"
    );

    const denied = await listPatientAttachmentsAction({ patientId: f.patientB1.id });
    expect(denied.success).toBe(false);
    if (!denied.success) {
      expect(denied.error).toMatch(/Paciente não encontrado|listar arquivos/i);
    }
  });

  it("uploadPatientAttachmentAction bloqueia pasta de outro paciente", async (ctx) => {
    if (!integrationDbUp || !fx) ctx.skip();
    const f = requireFixture(fx);
    const { createPatientPhotoFolder } = await import(
      "@/modules/clinical-records/services/patient-photo-folder.service"
    );
    const { uploadPatientAttachmentAction } = await import(
      "@/modules/clinical-records/actions/clinical-record.actions"
    );

    const folderA2 = await createPatientPhotoFolder(
      f.companyA.id,
      f.userA.id,
      f.patientA2.id,
      "Action A2",
    );

    const form = new FormData();
    form.set("patientId", f.patientA1.id);
    form.set("category", "photo");
    form.set("type", "OTHER");
    form.set("title", "cross");
    form.set("photoFolderId", folderA2.id);
    form.set("file", jpegFile("c.jpg"));

    const result = await uploadPatientAttachmentAction(form);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toMatch(/Pasta não encontrada|enviar o arquivo/i);
    }
  });

  it("deletePatientAttachmentAction não remove anexo de outra organização", async (ctx) => {
    if (!integrationDbUp || !fx) ctx.skip();
    const f = requireFixture(fx);
    const { uploadPatientAttachment } = await import(
      "@/modules/clinical-records/services/clinical-record.service"
    );
    const { deletePatientAttachmentAction } = await import(
      "@/modules/clinical-records/actions/clinical-record.actions"
    );

    const otherOrgAttachment = await uploadPatientAttachment(f.companyB.id, f.userB.id, {
      patientId: f.patientB1.id,
      type: "OTHER",
      category: "photo",
      title: "Alheio",
      fileName: "z.jpg",
      contentType: "image/jpeg",
      data: minimalJpegBuffer(),
    });

    const result = await deletePatientAttachmentAction({ id: otherOrgAttachment.id });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toMatch(/Arquivo não encontrado|remover o arquivo/i);
    }
  });

  it("upload rejeita category inválida com photoFolderId (action)", async (ctx) => {
    if (!integrationDbUp || !fx) ctx.skip();
    const f = requireFixture(fx);
    const { createPatientPhotoFolder } = await import(
      "@/modules/clinical-records/services/patient-photo-folder.service"
    );
    const { uploadPatientAttachmentAction } = await import(
      "@/modules/clinical-records/actions/clinical-record.actions"
    );

    const folder = await createPatientPhotoFolder(
      f.companyA.id,
      f.userA.id,
      f.patientA1.id,
      "Action validação",
    );

    const form = new FormData();
    form.set("patientId", f.patientA1.id);
    form.set("category", "document");
    form.set("photoFolderId", folder.id);
    form.set("file", jpegFile("d.jpg"));

    const result = await uploadPatientAttachmentAction(form);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toMatch(/devem ser enviados como foto/i);
    }
  });
});

describe.skipIf(runIntegration)("isolamento — pastas e fotos (integração Prisma)", () => {
  it("pula integração quando DATABASE_URL não é banco local", () => {
    expect(isLocalIntegrationDatabase()).toBe(false);
  });
});
