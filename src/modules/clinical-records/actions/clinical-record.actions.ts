"use server";

import { ZodError } from "zod";
import { requirePermission } from "@/shared/lib/session";
import type {
  AnamnesisDTO,
  AnamnesisRevisionDTO,
  CreateAnamnesisResult,
  ClinicalAttachmentDTO,
  ClinicalEvolutionDTO,
  ClinicalRecordDTO,
  ClinicalRecordEditorDataDTO,
} from "../dto/clinical-record.dto";
import {
  attachmentIdSchema,
  createAnamnesisSchema,
  createAttachmentSchema,
  createEvolutionSchema,
  evolutionIdSchema,
  createPhotoFolderSchema,
  listAttachmentsSchema,
  patientClinicalRecordSchema,
  patientPhotoFolderPatientSchema,
  updateEvolutionSchema,
  upsertAnamnesisSchema,
} from "../schemas/clinical-record.schemas";
import {
  createAnamnesis,
  createAttachment,
  createEvolution,
  deleteAttachment,
  deleteEvolution,
  getClinicalRecord,
  getClinicalRecordEditorData,
  listAnamnesisRevisions,
  listPatientAttachments,
  listPatientsForClinicalRecords,
  updateEvolution,
  uploadPatientAttachment,
  upsertAnamnesis,
} from "../services/clinical-record.service";
import {
  createPatientPhotoFolder,
  listPatientPhotoFolders,
  type PatientPhotoFolderDTO,
} from "../services/patient-photo-folder.service";
import { isAllowedPhotoContentType, PHOTO_MAX_BYTES } from "../utils/patient-photo.utils";

export type ClinicalRecordActionResult<T = undefined> =
  | { success: true; data: T; message?: string }
  | { success: false; error: string };

const message = (error: unknown, fallback: string) =>
  error instanceof ZodError
    ? (error.issues[0]?.message ?? "Dados inválidos")
    : error instanceof Error
      ? error.message
      : fallback;

export async function listClinicalRecordPatientsAction(): Promise<
  ClinicalRecordActionResult<{ id: string; name: string; preferredName: string | null }[]>
> {
  try {
    const user = await requirePermission("clinical_records:view");
    return { success: true, data: await listPatientsForClinicalRecords(user.companyId) };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível listar pacientes") };
  }
}

export async function getClinicalRecordAction(
  input: unknown,
): Promise<ClinicalRecordActionResult<ClinicalRecordDTO>> {
  try {
    const user = await requirePermission("clinical_records:view");
    const { patientId } = patientClinicalRecordSchema.parse(input);
    return { success: true, data: await getClinicalRecord(user.companyId, patientId) };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível carregar o prontuário") };
  }
}

export async function getClinicalRecordEditorDataAction(
  input: unknown,
): Promise<ClinicalRecordActionResult<ClinicalRecordEditorDataDTO>> {
  try {
    const user = await requirePermission("clinical_records:view");
    const { patientId } = patientClinicalRecordSchema.parse(input);
    return {
      success: true,
      data: await getClinicalRecordEditorData(user.companyId, patientId),
    };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível carregar dados auxiliares") };
  }
}

export async function createAnamnesisAction(
  input: unknown,
): Promise<ClinicalRecordActionResult<CreateAnamnesisResult>> {
  try {
    const user = await requirePermission("anamnesis:manage");
    const data = createAnamnesisSchema.parse(input);
    const result = await createAnamnesis(user.companyId, user.id, data);
    return { success: true, data: result, message: "Anamnese criada" };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível criar a anamnese") };
  }
}

export async function upsertAnamnesisAction(
  input: unknown,
): Promise<ClinicalRecordActionResult<AnamnesisDTO>> {
  try {
    const user = await requirePermission("anamnesis:manage");
    const data = upsertAnamnesisSchema.parse(input);
    const result = await upsertAnamnesis(user.companyId, user.id, data);
    return { success: true, data: result, message: "Anamnese salva" };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível salvar a anamnese") };
  }
}

export async function listAnamnesisRevisionsAction(
  input: unknown,
): Promise<ClinicalRecordActionResult<AnamnesisRevisionDTO[]>> {
  try {
    const user = await requirePermission("anamnesis:view");
    const { patientId } = patientClinicalRecordSchema.parse(input);
    return { success: true, data: await listAnamnesisRevisions(user.companyId, patientId) };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível carregar histórico") };
  }
}

export async function createEvolutionAction(
  input: unknown,
): Promise<ClinicalRecordActionResult<ClinicalEvolutionDTO>> {
  try {
    const user = await requirePermission("clinical_records:manage");
    const data = createEvolutionSchema.parse(input);
    const result = await createEvolution(user.companyId, user.id, data);
    return { success: true, data: result, message: "Evolução registrada" };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível registrar evolução") };
  }
}

export async function updateEvolutionAction(
  input: unknown,
): Promise<ClinicalRecordActionResult<ClinicalEvolutionDTO>> {
  try {
    const user = await requirePermission("clinical_records:manage");
    const data = updateEvolutionSchema.parse(input);
    const result = await updateEvolution(user.companyId, user.id, data);
    return { success: true, data: result, message: "Evolução atualizada" };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível atualizar evolução") };
  }
}

export async function deleteEvolutionAction(
  input: unknown,
): Promise<ClinicalRecordActionResult> {
  try {
    const user = await requirePermission("clinical_records:delete");
    const data = evolutionIdSchema.parse(input);
    await deleteEvolution(user.companyId, user.id, data.id, data.expectedUpdatedAt);
    return { success: true, data: undefined, message: "Evolução removida" };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível remover evolução") };
  }
}

export async function createAttachmentAction(
  input: unknown,
): Promise<ClinicalRecordActionResult<ClinicalAttachmentDTO>> {
  try {
    const user = await requirePermission("clinical_records:manage");
    const data = createAttachmentSchema.parse(input);
    const result = await createAttachment(user.companyId, user.id, data);
    return { success: true, data: result, message: "Documento registrado" };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível registrar documento") };
  }
}

/** Registro textual de documento na aba Documentos (sem arquivo). */
export async function registerPatientDocumentAction(
  input: unknown,
): Promise<ClinicalRecordActionResult<ClinicalAttachmentDTO>> {
  try {
    const user = await requirePermission("documents:manage");
    const data = createAttachmentSchema.parse(input);
    if (data.type !== "DOCUMENT") {
      return { success: false, error: "Tipo de anexo inválido para documentos." };
    }
    const result = await createAttachment(user.companyId, user.id, {
      ...data,
      fileKey: null,
      fileName: null,
      contentType: null,
      fileSize: null,
    });
    return { success: true, data: result, message: "Documento registrado" };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível registrar documento") };
  }
}

export async function listPatientAttachmentsAction(
  input: unknown,
): Promise<ClinicalRecordActionResult<ClinicalAttachmentDTO[]>> {
  try {
    const user = await requirePermission("documents:view");
    const data = listAttachmentsSchema.parse(input);
    return {
      success: true,
      data: await listPatientAttachments(user.companyId, data.patientId, data.type),
    };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível listar arquivos") };
  }
}

export async function deletePatientAttachmentAction(
  input: unknown,
): Promise<ClinicalRecordActionResult> {
  try {
    const user = await requirePermission("documents:manage");
    const { id } = attachmentIdSchema.parse(input);
    await deleteAttachment(user.companyId, user.id, id);
    return { success: true, data: undefined, message: "Arquivo removido" };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível remover o arquivo") };
  }
}

export async function uploadPatientAttachmentAction(
  formData: FormData,
): Promise<ClinicalRecordActionResult<ClinicalAttachmentDTO>> {
  try {
    const user = await requirePermission("documents:manage");
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return { success: false, error: "Selecione um arquivo para enviar" };
    }

    const photoFolderRaw = formData.get("photoFolderId");
    const photoFolderId = photoFolderRaw ? String(photoFolderRaw) : null;

    const categoryRaw = formData.get("category");
    const category = categoryRaw ? String(categoryRaw) : undefined;
    const contentType = file.type || "application/octet-stream";

    if (photoFolderId && category !== "photo") {
      return {
        success: false,
        error: "Anexos em pastas de fotos devem ser enviados como foto.",
      };
    }

    if (category === "photo" || photoFolderId) {
      if (file.size > PHOTO_MAX_BYTES) {
        return { success: false, error: "A imagem deve ter no máximo 10 MB." };
      }
      if (!isAllowedPhotoContentType(contentType)) {
        return { success: false, error: "Envie uma imagem JPEG, PNG ou WebP." };
      }
    }

    const typeRaw = formData.get("type");
    const attachmentType =
      category === "photo"
        ? "OTHER"
        : typeRaw
          ? String(typeRaw)
          : "DOCUMENT";

    const parsed = createAttachmentSchema.parse({
      patientId: String(formData.get("patientId") ?? ""),
      type: attachmentType,
      category,
      title: String(formData.get("title") ?? file.name),
      description: formData.get("description") ? String(formData.get("description")) : null,
      professionalId: formData.get("professionalId") ? String(formData.get("professionalId")) : null,
      photoFolderId,
      occurredAt: formData.get("occurredAt")
        ? new Date(String(formData.get("occurredAt"))).toISOString()
        : new Date().toISOString(),
    });

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await uploadPatientAttachment(user.companyId, user.id, {
      ...parsed,
      fileName: file.name,
      contentType,
      data: buffer,
    });
    return { success: true, data: result, message: "Arquivo enviado" };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível enviar o arquivo") };
  }
}

export async function listPatientPhotoFoldersAction(
  input: unknown,
): Promise<ClinicalRecordActionResult<PatientPhotoFolderDTO[]>> {
  try {
    const user = await requirePermission("documents:view");
    const data = patientPhotoFolderPatientSchema.parse(input);
    return {
      success: true,
      data: await listPatientPhotoFolders(user.companyId, data.patientId),
    };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível listar pastas de fotos") };
  }
}

export async function createPatientPhotoFolderAction(
  input: unknown,
): Promise<ClinicalRecordActionResult<PatientPhotoFolderDTO>> {
  try {
    const user = await requirePermission("documents:manage");
    const data = createPhotoFolderSchema.parse(input);
    const folder = await createPatientPhotoFolder(user.companyId, user.id, data.patientId, data.name);
    return { success: true, data: folder, message: "Pasta criada" };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível criar a pasta") };
  }
}
