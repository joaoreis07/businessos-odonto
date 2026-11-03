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
  chart = false,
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
  chart?: boolean;
  appearance?: "anatomical" | "occlusal";
  view?: "vestibular" | "lingual" | "palatal";
  showNumber?: boolean;
}) {
  const split = Math.ceil(teeth.length / 2);
  const left = teeth.slice(0, split);
  const right = teeth.slice(split);
  const rowClass = chart
    ? "flex w-full min-w-0 items-end justify-center gap-1"
    : "flex w-max min-w-full items-end justify-center gap-2 sm:gap-3";
  const halfClass = chart
    ? "flex min-w-0 flex-1 justify-end gap-px"
    : "flex justify-end gap-px sm:min-w-0 sm:flex-1 sm:gap-0.5";
  const halfRightClass = chart
    ? "flex min-w-0 flex-1 justify-start gap-px"
    : "flex justify-start gap-px sm:min-w-0 sm:flex-1 sm:gap-0.5";

  function renderTooth(number: number) {
    const tooth = teethByNumber.get(number);
    if (!tooth) return null;
    return (
      <InteractiveTooth
        key={number}
        tooth={tooth}
        selected={selected}
        compact={compact}
        mini={mini}
        chart={chart}
        appearance={appearance}
        view={view}
        showNumber={showNumber}
        onSelectFace={onSelectFace}
        onSelectWhole={onSelectWhole}
      />
    );
  }

  return (
    <div className={rowClass}>
      <div className={halfClass}>{left.map(renderTooth)}</div>
      <span
        className={
          chart
            ? "mb-4 h-7 w-px shrink-0 bg-border sm:mb-5 sm:h-9"
            : "mb-5 h-8 w-px shrink-0 bg-border sm:h-10"
        }
        aria-hidden="true"
        title="Linha média"
      />
      <div className={halfRightClass}>{right.map(renderTooth)}</div>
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
  variant?: "full" | "embedded" | "composer" | "chart";
}) {
  const teethByNumber = new Map(teeth.map((tooth) => [tooth.number, tooth]));
  const permanent = dentition === "PERMANENT" || dentition === "BOTH";
  const deciduous = dentition === "DECIDUOUS" || dentition === "BOTH";
  const embedded = variant === "embedded";
  const composer = variant === "composer";
  const chart = variant === "chart";
  const compactChart = embedded || composer;
  const showDetailedArches = variant === "full" || chart;
  const viewLabelClass = chart ? "block w-14 shrink-0 text-right text-[10px] text-muted-foreground" : "hidden w-14 shrink-0 text-right text-[10px] text-muted-foreground sm:block";

  const legend = (
    <ul
      className={
        chart
          ? "mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] font-medium text-muted-foreground"
          : "grid w-full grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] font-medium text-muted-foreground sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-y-1"
      }
    >
      {LEGEND.map(({ label, color }) => (
        <li key={label} className="inline-flex items-center gap-1.5">
          <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
          {label}
        </li>
      ))}
    </ul>
  );

  return (
    <section
      aria-label="Odontograma interativo"
      className={
        embedded || composer || chart
          ? "min-w-0 p-0"
          : "surface-card min-w-0 overflow-hidden p-4 sm:p-5"
      }
    >
      {chart ? null : (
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
          {legend}
        </div>
      )}

      <div
        className={
          chart
            ? "min-w-0 overflow-x-auto overscroll-x-contain [scrollbar-width:thin]"
            : "min-w-0 overflow-x-auto overscroll-x-contain [scrollbar-width:thin]"
        }
      >
        <div
          className={
            chart
              ? "w-full min-w-0 space-y-1.5"
              : compactChart
                ? "w-max min-w-full space-y-2"
                : "w-max min-w-full space-y-3"
          }
        >
          {permanent ? (
            compactChart && !showDetailedArches ? (
              <div className="space-y-1.5">
                <ArchRow teeth={PERMANENT_UPPER} teethByNumber={teethByNumber} selected={selected} mini={embedded} compact={composer} onSelectFace={onSelectFace} onSelectWhole={onSelectWhole} />
                <div className="mx-auto h-px w-[96%] bg-border" />
                <ArchRow teeth={PERMANENT_LOWER} teethByNumber={teethByNumber} selected={selected} mini={embedded} compact={composer} onSelectFace={onSelectFace} onSelectWhole={onSelectWhole} />
              </div>
            ) : showDetailedArches ? (
            <div className="space-y-1.5">
              <div className="flex min-w-0 items-center gap-2"><span className={viewLabelClass}>Vestibular</span><div className="min-w-0 flex-1"><ArchRow teeth={PERMANENT_UPPER} teethByNumber={teethByNumber} selected={selected} chart={chart} compact={composer} appearance="anatomical" view="vestibular" showNumber={false} onSelectFace={onSelectFace} onSelectWhole={onSelectWhole} /></div></div>
              <div className="flex min-w-0 items-center gap-2"><span className={viewLabelClass}>Oclusal</span><div className="min-w-0 flex-1"><ArchRow teeth={PERMANENT_UPPER} teethByNumber={teethByNumber} selected={selected} chart={chart} compact={composer} appearance="occlusal" showNumber={false} onSelectFace={onSelectFace} onSelectWhole={onSelectWhole} /></div></div>
              <div className="flex min-w-0 items-center gap-2"><span className={viewLabelClass}>Palatina</span><div className="min-w-0 flex-1"><ArchRow teeth={PERMANENT_UPPER} teethByNumber={teethByNumber} selected={selected} chart={chart} compact={composer} appearance="anatomical" view="palatal" showNumber onSelectFace={onSelectFace} onSelectWhole={onSelectWhole} /></div></div>
              <div className="mx-auto h-px w-[96%] border-t border-dashed border-border" />
              <div className="flex min-w-0 items-center gap-2"><span className={viewLabelClass}>Lingual</span><div className="min-w-0 flex-1"><ArchRow teeth={PERMANENT_LOWER} teethByNumber={teethByNumber} selected={selected} chart={chart} compact={composer} appearance="anatomical" view="lingual" showNumber={false} onSelectFace={onSelectFace} onSelectWhole={onSelectWhole} /></div></div>
              <div className="flex min-w-0 items-center gap-2"><span className={viewLabelClass}>Oclusal</span><div className="min-w-0 flex-1"><ArchRow teeth={PERMANENT_LOWER} teethByNumber={teethByNumber} selected={selected} chart={chart} compact={composer} appearance="occlusal" showNumber={false} onSelectFace={onSelectFace} onSelectWhole={onSelectWhole} /></div></div>
              <div className="flex min-w-0 items-center gap-2"><span className={viewLabelClass}>Vestibular</span><div className="min-w-0 flex-1"><ArchRow teeth={PERMANENT_LOWER} teethByNumber={teethByNumber} selected={selected} chart={chart} compact={composer} appearance="anatomical" view="vestibular" showNumber onSelectFace={onSelectFace} onSelectWhole={onSelectWhole} /></div></div>
            </div>
            ) : null
          ) : null}

          {deciduous ? (
            <div className="space-y-1.5">
              {composer ? null : (
                <p className="text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Dentição decídua
                </p>
              )}
              <div className={chart ? "w-full min-w-0" : "mx-auto w-max md:max-w-[72%] md:w-full"}>
                <ArchRow
                  teeth={DECIDUOUS_UPPER}
                  teethByNumber={teethByNumber}
                  selected={selected}
                  chart={chart}
                  compact={!chart}
                  mini={embedded && !chart}
                  onSelectFace={onSelectFace}
                  onSelectWhole={onSelectWhole}
                />
                <div className="my-1.5 h-px bg-border" />
                <ArchRow
                  teeth={DECIDUOUS_LOWER}
                  teethByNumber={teethByNumber}
                  selected={selected}
                  chart={chart}
                  compact={!chart}
                  mini={embedded && !chart}
                  onSelectFace={onSelectFace}
                  onSelectWhole={onSelectWhole}
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>
      {chart ? legend : null}
    </section>
  );
}
