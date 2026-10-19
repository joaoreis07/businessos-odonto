export type AvatarGender = "MALE" | "FEMALE" | "OTHER" | "UNSPECIFIED" | null | undefined;

/** A foto vem do cadastro. O gênero vem do cadastro. O nome não entra na escolha. */
export function pickAvatarKind(imageUrl: string | null | undefined, gender: AvatarGender): "photo" | "male" | "female" | "neutral" {
  if (imageUrl?.trim()) return "photo";
  if (gender === "MALE") return "male";
  if (gender === "FEMALE") return "female";
  return "neutral";
}
