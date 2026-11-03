export const PHOTO_MAX_BYTES = 10 * 1024 * 1024;

export const PHOTO_CONTENT_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"] as const;

export function normalizePhotoFolderName(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

export function isAllowedPhotoContentType(contentType: string): boolean {
  const normalized = contentType.toLowerCase().split(";")[0]?.trim() ?? "";
  return (PHOTO_CONTENT_TYPES as readonly string[]).includes(normalized);
}

export function filterPhotosByFolder<T extends { photoFolderId: string | null }>(
  photos: T[],
  folderId: string | null,
): T[] {
  if (folderId === null) return photos;
  return photos.filter((photo) => photo.photoFolderId === folderId);
}
