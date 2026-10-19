import { pickAvatarKind, type AvatarGender } from "./user-avatar-kind";

function Silhouette({ variant }: { variant: "male" | "female" | "neutral" }) {
  const hair = variant === "female" ? "M8 18c1-8 6-12 10-12s9 4 10 12v3H8z" : variant === "male" ? "M9 16c1-6 5-9 9-9s8 3 9 9v2H9z" : "M10 17c1-5 4-8 8-8s7 3 8 8v2H10z";
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true" className="size-full">
      <circle cx="18" cy="18" r="18" fill="#e7e5e4" />
      <path d={hair} fill="#44403c" />
      <circle cx="18" cy="15" r="5" fill="#f5d0b5" />
      <path d="M8 32c2-6 6-8 10-8s8 2 10 8" fill="#78716c" />
    </svg>
  );
}

/** Foto cadastrada, senão desenho pelo gênero, senão desenho neutro. O nome não escolhe o gênero. */
export function UserAvatar({
  imageUrl,
  gender,
  label,
}: {
  imageUrl?: string | null;
  gender?: AvatarGender;
  label: string;
}) {
  const kind = pickAvatarKind(imageUrl, gender);
  if (kind === "photo" && imageUrl) {
    const safeUrl = imageUrl.replace(/["\\\n\r]/g, "");
    return <span role="img" aria-label={label} className="block size-full bg-cover bg-center" style={{ backgroundImage: `url("${safeUrl}")` }} />;
  }
  const variant = kind === "male" || kind === "female" ? kind : "neutral";
  return (
    <span role="img" aria-label={label} className="block size-full">
      <Silhouette variant={variant} />
    </span>
  );
}
