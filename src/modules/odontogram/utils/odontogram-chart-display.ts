import type { ToothSurface } from "@prisma/client";
import type { OdontogramToothDTO } from "../dto/odontogram.dto";
import {
  DECIDUOUS_LOWER,
  DECIDUOUS_UPPER,
  PERMANENT_LOWER,
  PERMANENT_UPPER,
  type DentitionFilter,
  isDeciduousTooth,
  teethForDentition,
} from "./fdi-notation";

const ARCH_SITE_PREFIX = "ARCADA:";

/** Rótulo de local exibido na aba Odontograma (tela 21). Não altera dados persistidos. */
export function formatOdontogramProcedureSite(
  toothNumber: number,
  surfaces: ToothSurface[],
  notes: string | null,
): string {
  if (notes?.startsWith(ARCH_SITE_PREFIX)) {
    return notes.slice(ARCH_SITE_PREFIX.length).trim();
  }
  if (surfaces.includes("WHOLE")) {
    const quadrant = Math.floor(toothNumber / 10);
    if ([1, 2, 5, 6].includes(quadrant) && !isDeciduousTooth(toothNumber)) {
      return "Arcada Superior";
    }
    if ([3, 4, 7, 8].includes(quadrant) && !isDeciduousTooth(toothNumber)) {
      return "Arcada Inferior";
    }
  }
  return String(toothNumber);
}

export function archSiteNote(label: "Arcada Superior" | "Arcada Inferior"): string {
  return `${ARCH_SITE_PREFIX}${label}`;
}

export type OdontogramProcedureRow = {
  id: string;
  surfaces: ToothSurface[];
  notes: string | null;
  code: string;
  title: string;
  createdAt: string;
};

/** Slot vazio só para renderização; não persiste clínica inventada. */
export function emptyOdontogramToothDisplay(number: number): OdontogramToothDTO {
  return {
    id: `display-slot-${number}`,
    number,
    conditions: [],
    procedures: [],
    observations: [],
  };
}

/** Garante uma entrada por FDI da dentição ativa, preservando dados do servidor. */
export function mergeOdontogramTeethForDisplay(
  teeth: OdontogramToothDTO[],
  dentition: DentitionFilter,
): OdontogramToothDTO[] {
  const byNumber = new Map(teeth.map((tooth) => [tooth.number, tooth]));
  return teethForDentition(dentition).map(
    (number) => byNumber.get(number) ?? emptyOdontogramToothDisplay(number),
  );
}

/** Seis fileiras da aba Odontograma (permanente): 3 superiores + 3 inferiores. */
export const CHART_PERMANENT_VIEW_ROWS = [
  { label: "Vestibular", arch: "upper" as const },
  { label: "Oclusal", arch: "upper" as const },
  { label: "Palatina", arch: "upper" as const },
  { label: "Lingual", arch: "lower" as const },
  { label: "Oclusal", arch: "lower" as const },
  { label: "Vestibular", arch: "lower" as const },
] as const;

export function permanentArchTeeth(arch: "upper" | "lower"): number[] {
  return arch === "upper" ? [...PERMANENT_UPPER] : [...PERMANENT_LOWER];
}

export function deciduousArchTeeth(arch: "upper" | "lower"): number[] {
  return arch === "upper" ? [...DECIDUOUS_UPPER] : [...DECIDUOUS_LOWER];
}

export function flattenOdontogramProcedures(
  teeth: { number: number; procedures: OdontogramProcedureRow[] }[],
): Array<OdontogramProcedureRow & { toothNumber: number }> {
  return teeth
    .flatMap((tooth) =>
      tooth.procedures.map((procedure) => ({
        ...procedure,
        toothNumber: tooth.number,
      })),
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
