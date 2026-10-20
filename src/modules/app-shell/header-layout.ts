/** Medidas do header laranja/chumbo (tela_6). A busca encolhe; os ícones não. */
export const HEADER_SEARCH_MAX_PX = 615;
/** Gap entre ícones (lg). Centro a centro ≈ 26 + 22 = 48 px (~50 da referência). */
export const HEADER_ICON_GAP_PX = 22;
export const HEADER_ICON_SIZE_PX = 26;
export const HEADER_WIDE_SEARCH_MIN_PX = 1775;

export function headerSearchClass() {
  return "mx-auto hidden h-[46px] w-full min-w-0 max-w-[615px] items-center gap-2.5 rounded-[10px] border border-[var(--header-search-border)] bg-[var(--header-search)] px-3.5 text-[16px] text-[#8a817c] sm:flex min-[1775px]:hidden";
}

export function headerSearchWideClass() {
  return "absolute left-1/2 hidden h-[46px] w-[615px] max-w-[615px] -translate-x-1/2 items-center gap-2.5 rounded-[10px] border border-[var(--header-search-border)] bg-[var(--header-search)] px-3.5 text-[16px] text-[#8a817c] min-[1775px]:flex";
}
