/**
 * First token of a person name for greetings.
 * If the first token is a short honorific abbreviation (Dra., Dr.),
 * keep it together with the following given name so "Dra. Ana Ativacao"
 * becomes "Dra. Ana" instead of the truncated "Dra.".
 */
const HONORIFIC = /^(dra?|srta?|sra?)\.?$/i;

export function greetingGivenName(fullName: string | null | undefined): string {
  const parts = fullName?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (parts.length === 0) return "usuário";
  if (parts.length >= 2 && HONORIFIC.test(parts[0])) {
    return `${parts[0]} ${parts[1]}`;
  }
  return parts[0];
}
