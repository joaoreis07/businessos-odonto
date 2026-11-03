import { describe, expect, it } from "vitest";
import {
  filterPhotosByFolder,
  isAllowedPhotoContentType,
  normalizePhotoFolderName,
  PHOTO_MAX_BYTES,
} from "./patient-photo.utils";

describe("normalizePhotoFolderName", () => {
  it("remove espaços extras", () => {
    expect(normalizePhotoFolderName("  Pré-operatório  ")).toBe("Pré-operatório");
  });

  it("rejeita nome vazio após normalização", () => {
    expect(normalizePhotoFolderName("   ")).toBe("");
  });
});

describe("isAllowedPhotoContentType", () => {
  it("aceita jpeg e webp", () => {
    expect(isAllowedPhotoContentType("image/jpeg")).toBe(true);
    expect(isAllowedPhotoContentType("image/webp")).toBe(true);
  });

  it("rejeita pdf", () => {
    expect(isAllowedPhotoContentType("application/pdf")).toBe(false);
  });
});

describe("filterPhotosByFolder", () => {
  const rows = [
    { id: "1", photoFolderId: "f1" },
    { id: "2", photoFolderId: null },
    { id: "3", photoFolderId: "f1" },
  ];

  it("retorna todas quando folderId é null", () => {
    expect(filterPhotosByFolder(rows, null)).toHaveLength(3);
  });

  it("filtra por pasta", () => {
    expect(filterPhotosByFolder(rows, "f1").map((r) => r.id)).toEqual(["1", "3"]);
  });
});

describe("PHOTO_MAX_BYTES", () => {
  it("limite de 10 MB para UI de fotos", () => {
    expect(PHOTO_MAX_BYTES).toBe(10_485_760);
  });
});
