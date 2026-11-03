import { describe, expect, it } from "vitest";
import { paginateDocuments } from "./patient-documents-pagination";

describe("paginateDocuments", () => {
  const rows = Array.from({ length: 17 }, (_, i) => i + 1);

  it("pagina com 8 linhas por página", () => {
    const first = paginateDocuments(rows, 1, 8);
    expect(first.items).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(first.totalPages).toBe(3);
    expect(first.page).toBe(1);

    const last = paginateDocuments(rows, 3, 8);
    expect(last.items).toEqual([17]);
    expect(last.page).toBe(3);
  });

  it("limita página acima do total", () => {
    const slice = paginateDocuments(rows, 99, 8);
    expect(slice.page).toBe(3);
    expect(slice.items).toEqual([17]);
  });

  it("retorna página vazia quando não há itens", () => {
    const slice = paginateDocuments([], 1, 8);
    expect(slice.totalItems).toBe(0);
    expect(slice.totalPages).toBe(1);
    expect(slice.items).toEqual([]);
  });
});
