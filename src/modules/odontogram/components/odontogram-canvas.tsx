"use client";

import type { OdontogramToothDTO } from "../dto/odontogram.dto";
import {
  DECIDUOUS_LOWER,
  DECIDUOUS_UPPER,
  PERMANENT_LOWER,
  PERMANENT_UPPER,
  type DentitionFilter,
} from "../utils/fdi-notation";
import type { ToothSelection } from "../utils/tooth-surfaces";
import { InteractiveTooth } from "./interactive-tooth";
import type { ToothSurface } from "@prisma/client";

const LEGEND = [
  { label: "A realizar", color: "#ef4444" },
  { label: "Executado", color: "#16a34a" },
  { label: "Existente", color: "#38bdf8" },
] as const;

function ArchRow({
  teeth,
  teethByNumber,
  selected,
  onSelectFace,
  onSelectWhole,
  compact = false,
  mini = false,
  appearance = "anatomical",
  view,
  showNumber = true,
}: {
  teeth: number[];
  teethByNumber: Map<number, OdontogramToothDTO>;
  selected: ToothSelection[];
  onSelectFace: (toothNumber: number, surface: ToothSurface, additive: boolean) => void;
  onSelectWhole: (toothNumber: number, additive: boolean) => void;
  compact?: boolean;
  mini?: boolean;
  appearance?: "anatomical" | "occlusal";
  view?: "vestibular" | "lingual" | "palatal";
  showNumber?: boolean;
}) {
  const split = Math.ceil(teeth.length / 2);
  const left = teeth.slice(0, split);
  const right = teeth.slice(split);

  return (
    <div className="flex w-max min-w-full items-end justify-center gap-2 sm:gap-3">
      <div className="flex justify-end gap-px sm:min-w-0 sm:flex-1 sm:gap-0.5">
        {left.map((number) => {
          const tooth = teethByNumber.get(number);
          if (!tooth) return null;
          return (
            <InteractiveTooth
              key={number}
              tooth={tooth}
              selected={selected}
              compact={compact}
              mini={mini}
              appearance={appearance}
              view={view}
              showNumber={showNumber}
              onSelectFace={onSelectFace}
              onSelectWhole={onSelectWhole}
            />
          );
        })}
      </div>
      <span
        className="mb-5 h-8 w-px shrink-0 bg-border sm:h-10"
        aria-hidden="true"
        title="Linha média"
      />
      <div className="flex justify-start gap-px sm:min-w-0 sm:flex-1 sm:gap-0.5">
        {right.map((number) => {
          const tooth = teethByNumber.get(number);
          if (!tooth) return null;
          return (
            <InteractiveTooth
              key={number}
              tooth={tooth}
              selected={selected}
              compact={compact}
              mini={mini}
              appearance={appearance}
              view={view}
              showNumber={showNumber}
              onSelectFace={onSelectFace}
              onSelectWhole={onSelectWhole}
            />
          );
        })}
      </div>
    </div>
  );
}

export function OdontogramCanvas({
  teeth,
  dentition,
  selected,
  onSelectFace,
  onSelectWhole,
  variant = "full",
}: {
  teeth: OdontogramToothDTO[];
  dentition: DentitionFilter;
  selected: ToothSelection[];
  onSelectFace: (toothNumber: number, surface: ToothSurface, additive: boolean) => void;
  onSelectWhole: (toothNumber: number, additive: boolean) => void;
  variant?: "full" | "embedded" | "composer";
}) {
  const teethByNumber = new Map(teeth.map((tooth) => [tooth.number, tooth]));
  const permanent = dentition === "PERMANENT" || dentition === "BOTH";
  const deciduous = dentition === "DECIDUOUS" || dentition === "BOTH";
  const embedded = variant === "embedded";
  const composer = variant === "composer";
  const compactChart = embedded || composer;

  return (
    <section
      aria-label="Odontograma interativo"
      className={
        embedded || composer
          ? "min-w-0 p-0"
          : "surface-card min-w-0 overflow-hidden p-4 sm:p-5"
      }
    >
      <div
        className={
          compactChart
            ? "mb-2 flex flex-wrap items-center gap-x-3 gap-y-1"
            : "mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3"
        }
      >
        {compactChart ? null : (
          <>
            <p className="text-xs leading-snug text-muted-foreground md:hidden">
              Toque na face para selecioná-la. Toque no número FDI para o dente inteiro.
            </p>
            <p className="hidden text-xs text-muted-foreground md:block">
              Clique na face para selecioná-la. Clique no número FDI para o dente inteiro. Shift ou Ctrl
              para múltiplos.
            </p>
          </>
        )}
        <ul className="grid w-full grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] font-medium text-muted-foreground sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-y-1">
          {LEGEND.map(({ label, color }) => (
            <li key={label} className="inline-flex items-center gap-1.5">
              <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
              {label}
            </li>
          ))}
        </ul>
      </div>

      <div className="min-w-0 overflow-x-auto overscroll-x-contain [scrollbar-width:thin]">
        <div className={compactChart ? "w-max min-w-full space-y-2" : "w-max min-w-full space-y-3"}>
          {permanent ? (
            compactChart ? (
              <div className="space-y-1.5">
                <ArchRow teeth={PERMANENT_UPPER} teethByNumber={teethByNumber} selected={selected} mini={embedded} compact={composer} onSelectFace={onSelectFace} onSelectWhole={onSelectWhole} />
                <div className="mx-auto h-px w-[96%] bg-border" />
                <ArchRow teeth={PERMANENT_LOWER} teethByNumber={teethByNumber} selected={selected} mini={embedded} compact={composer} onSelectFace={onSelectFace} onSelectWhole={onSelectWhole} />
              </div>
            ) : (
            <div className="space-y-1.5">
              {compactChart ? null : (
                <p className="text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Arcada superior</p>
              )}
              <div className="flex items-center gap-2"><span className="hidden w-14 shrink-0 text-right text-[10px] text-muted-foreground sm:block">Vestibular</span><ArchRow teeth={PERMANENT_UPPER} teethByNumber={teethByNumber} selected={selected} mini={embedded} compact={composer} appearance="anatomical" view="vestibular" showNumber={false} onSelectFace={onSelectFace} onSelectWhole={onSelectWhole} /></div>
              <div className="flex items-center gap-2"><span className="hidden w-14 shrink-0 text-right text-[10px] text-muted-foreground sm:block">Oclusal</span><ArchRow teeth={PERMANENT_UPPER} teethByNumber={teethByNumber} selected={selected} mini={embedded} compact={composer} appearance="occlusal" showNumber={false} onSelectFace={onSelectFace} onSelectWhole={onSelectWhole} /></div>
              <div className="flex items-center gap-2"><span className="hidden w-14 shrink-0 text-right text-[10px] text-muted-foreground sm:block">Palatina</span><ArchRow teeth={PERMANENT_UPPER} teethByNumber={teethByNumber} selected={selected} mini={embedded} compact={composer} appearance="anatomical" view="palatal" showNumber onSelectFace={onSelectFace} onSelectWhole={onSelectWhole} /></div>
              <div className="mx-auto h-px w-[96%] bg-border" />
              <div className="flex items-center gap-2"><span className="hidden w-14 shrink-0 text-right text-[10px] text-muted-foreground sm:block">Lingual</span><ArchRow teeth={PERMANENT_LOWER} teethByNumber={teethByNumber} selected={selected} mini={embedded} compact={composer} appearance="anatomical" view="lingual" showNumber={false} onSelectFace={onSelectFace} onSelectWhole={onSelectWhole} /></div>
              <div className="flex items-center gap-2"><span className="hidden w-14 shrink-0 text-right text-[10px] text-muted-foreground sm:block">Oclusal</span><ArchRow teeth={PERMANENT_LOWER} teethByNumber={teethByNumber} selected={selected} mini={embedded} compact={composer} appearance="occlusal" showNumber={false} onSelectFace={onSelectFace} onSelectWhole={onSelectWhole} /></div>
              <div className="flex items-center gap-2"><span className="hidden w-14 shrink-0 text-right text-[10px] text-muted-foreground sm:block">Vestibular</span><ArchRow teeth={PERMANENT_LOWER} teethByNumber={teethByNumber} selected={selected} mini={embedded} compact={composer} appearance="anatomical" view="vestibular" showNumber onSelectFace={onSelectFace} onSelectWhole={onSelectWhole} /></div>
            </div>
            )
          ) : null}

          {deciduous ? (
            <div className="space-y-1.5">
              {composer ? null : (
                <p className="text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Dentição decídua
                </p>
              )}
              <div className="mx-auto w-max md:max-w-[72%] md:w-full">
                <ArchRow
                  teeth={DECIDUOUS_UPPER}
                  teethByNumber={teethByNumber}
                  selected={selected}
                  compact
                  mini={embedded}
                  onSelectFace={onSelectFace}
                  onSelectWhole={onSelectWhole}
                />
                <div className="my-1.5 h-px bg-border" />
                <ArchRow
                  teeth={DECIDUOUS_LOWER}
                  teethByNumber={teethByNumber}
                  selected={selected}
                  compact
                  mini={embedded}
                  onSelectFace={onSelectFace}
                  onSelectWhole={onSelectWhole}
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
