export const DEFAULT_DOCUMENTS_PAGE_SIZE = 8;

export const DOCUMENTS_PAGE_SIZE_OPTIONS = [8, 10, 20, 50] as const;

export type DocumentsPageSlice<T> = {
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
  items: T[];
};

export function paginateDocuments<T>(
  rows: T[],
  page: number,
  pageSize: number,
): DocumentsPageSlice<T> {
  const safeSize = Math.max(1, pageSize);
  const totalItems = rows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * safeSize;
  return {
    page: safePage,
    pageSize: safeSize,
    totalPages,
    totalItems,
    items: rows.slice(start, start + safeSize),
  };
}
