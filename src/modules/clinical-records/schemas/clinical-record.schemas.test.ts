import { describe, expect, it } from "vitest";
import { createAttachmentSchema } from "./clinical-record.schemas";

describe("createAttachmentSchema — pastas de fotos", () => {
  const base = {
    patientId: "clxxxxxxxxxxxxxxxxxxxxxxxxx",
    type: "OTHER" as const,
    title: "Foto",
  };

  it("aceita foto com pasta quando category é photo", () => {
    const parsed = createAttachmentSchema.safeParse({
      ...base,
      category: "photo",
      photoFolderId: "clyyyyyyyyyyyyyyyyyyyyyyyyy",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejeita pasta de fotos sem category photo", () => {
    const parsed = createAttachmentSchema.safeParse({
      ...base,
      category: "document",
      photoFolderId: "clyyyyyyyyyyyyyyyyyyyyyyyyy",
    });
    expect(parsed.success).toBe(false);
  });
});
