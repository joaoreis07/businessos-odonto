"use client";

import type { ToothSurface } from "@prisma/client";
import type { OdontogramToothDTO } from "../dto/odontogram.dto";
import {
  canvasSurfacesForTooth,
  faceClinicalFill,
  faceClinicalHint,
  mesialOnLeft,
  SURFACE_LABELS,
  type ToothSelection,
  vestibularOnTop,
} from "../utils/tooth-surfaces";

type FaceRegion = {
  surface: ToothSurface;
  points: string;
  hitPoints: string;
  labelX: number;
  labelY: number;
  shortLabel: string;
};

function buildFaceRegions(toothNumber: number): FaceRegion[] {
  const mesialLeft = mesialOnLeft(toothNumber);
  const vestTop = vestibularOnTop(toothNumber);
  const anterior = canvasSurfacesForTooth(toothNumber).includes("INCISAL");
  const centerSurface: ToothSurface = anterior ? "INCISAL" : "OCCLUSAL";

  const mesial: FaceRegion = {
    surface: "MESIAL",
    points: mesialLeft ? "2,14 2,36 17,28 17,22" : "33,14 33,36 18,28 18,22",
    hitPoints: mesialLeft ? "0,8 0,42 19,34 19,16" : "31,16 31,34 50,42 50,8",
    labelX: mesialLeft ? 8 : 42,
    labelY: 25,
    shortLabel: "M",
  };
  const distal: FaceRegion = {
    surface: "DISTAL",
    points: mesialLeft ? "33,14 33,36 18,28 18,22" : "2,14 2,36 17,28 17,22",
    hitPoints: mesialLeft ? "31,16 31,34 50,42 50,8" : "0,8 0,42 19,34 19,16",
    labelX: mesialLeft ? 42 : 8,
    labelY: 25,
    shortLabel: "D",
  };
  const occlusal: FaceRegion = {
    surface: centerSurface,
    points: "17,18 33,18 33,32 17,32",
    hitPoints: "15,16 35,16 35,34 15,34",
    labelX: 25,
    labelY: 25,
    shortLabel: anterior ? "I" : "O",
  };
  const vestibular: FaceRegion = vestTop
    ? {
        surface: "VESTIBULAR",
        points: "17,4 33,4 33,18 17,18",
        hitPoints: "15,1 35,1 35,18 15,18",
        labelX: 25,
        labelY: 11,
        shortLabel: "V",
      }
    : {
        surface: "VESTIBULAR",
        points: "17,32 33,32 33,46 17,46",
        hitPoints: "15,32 35,32 35,49 15,49",
        labelX: 25,
        labelY: 39,
        shortLabel: "V",
      };
  const lingual: FaceRegion = vestTop
    ? {
        surface: "LINGUAL",
        points: "17,32 33,32 33,46 17,46",
        hitPoints: "15,32 35,32 35,49 15,49",
        labelX: 25,
        labelY: 39,
        shortLabel: "P",
      }
    : {
        surface: "LINGUAL",
        points: "17,4 33,4 33,18 17,18",
        hitPoints: "15,1 35,1 35,18 15,18",
        labelX: 25,
        labelY: 11,
        shortLabel: "L",
      };

  return [mesial, distal, occlusal, vestibular, lingual];
}

function toothKind(toothNumber: number): "incisor" | "canine" | "premolar" | "molar" {
  const position = toothNumber % 10;
  if (position <= 2) return "incisor";
  if (position === 3) return "canine";
  if (position <= 5) return "premolar";
  return "molar";
}

function mapPoints(points: string, box: { x: number; y: number; w: number; h: number }) {
  return points
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [x, y] = pair.split(",").map(Number);
      return `${(box.x + (x / 50) * box.w).toFixed(1)},${(box.y + (y / 50) * box.h).toFixed(1)}`;
    })
    .join(" ");
}

const TOOTH_PATHS: Record<"incisor" | "canine" | "premolar" | "molar", { body: string; crown: string }> = {
  incisor: {
    body: "M32 3c3 0 5 6 5 14l2 28c2 8 4 16 2 26l-2 30c-2 6-14 6-16 0l-2-30c-2-10 0-18 2-26l2-28c0-8 2-14 5-14z",
    crown: "M25 48h14c2 8 3 18 2 28l-1 22c-1 4-10 4-12 0l-1-22c-1-10 0-20 2-28z",
  },
  canine: {
    body: "M32 2c2 0 4 5 4 12l3 30c3 10 6 18 3 28l-4 28c-1 5-7 8-10 4l-6-24c-3-10-1-20 2-30l4-32c1-8 3-16 6-16z",
    crown: "M24 50c4 6 12 6 16 0l2 18-4 28c-2 6-10 8-14 2l-4-26z",
  },
  premolar: {
    body: "M22 54c-3-12-6-28-4-47 10 13 12 29 13 43 3-15 8-30 15-43 2 20-2 36-7 48l7 8 1 18c0 16-6 25-15 25-9 0-15-9-15-25V63c0-4 2-7 5-9z",
    crown: "M19 55c5 2 9 0 12-3 4 3 9 5 14 2l2 15c1 15-5 30-15 35-10-5-16-20-15-35z",
  },
  molar: {
    body: "M17 54c-5-13-7-29-7-45 11 12 14 26 17 40 1-16 2-32 5-47 4 15 5 31 6 47 4-15 8-29 17-41-1 18-3 34-9 47 8 3 12 9 11 18l-2 16c-2 14-9 22-23 22s-21-8-23-22l-2-16c-1-9 3-15 10-19z",
    crown: "M13 56c7 1 13-2 19-6 6 4 12 7 19 6l2 14c2 17-6 33-21 37-15-4-23-20-21-37z",
  },
};

const OCCLUSAL_PATHS: Record<"incisor" | "canine" | "premolar" | "molar", string> = {
  incisor: "M25 4Q32 1 39 4Q47 11 45 25Q43 42 32 47Q21 42 19 25Q17 11 25 4Z",
  canine: "M32 2Q40 5 44 15Q48 31 32 48Q16 31 20 15Q24 5 32 2Z",
  premolar: "M16 10Q20 3 27 8Q32 12 36 8Q43 3 47 11Q52 21 47 36Q42 46 32 44Q22 47 16 37Q11 23 16 10Z",
  molar: "M13 9Q21 2 28 8Q32 12 36 8Q44 2 51 10Q56 18 50 37Q45 48 36 43Q32 40 28 43Q18 49 13 38Q7 20 13 9Z",
};

function faceIsSelected(selectedSurfaces: ToothSurface[], regionSurface: ToothSurface): boolean {
  if (selectedSurfaces.includes("WHOLE")) return true;
  return selectedSurfaces.includes(regionSurface);
}

export function InteractiveTooth({
  tooth,
  selected,
  compact = false,
  mini = false,
  chart = false,
  appearance = "anatomical",
  view,
  showNumber = true,
  onSelectFace,
  onSelectWhole,
}: {
  tooth: OdontogramToothDTO;
  selected: ToothSelection[];
  compact?: boolean;
  mini?: boolean;
  chart?: boolean;
  appearance?: "anatomical" | "occlusal";
  view?: "vestibular" | "lingual" | "palatal";
  showNumber?: boolean;
  onSelectFace: (toothNumber: number, surface: ToothSurface, additive: boolean) => void;
  onSelectWhole: (toothNumber: number, additive: boolean) => void;
}) {
  const toothSelected = selected.some((item) => item.toothNumber === tooth.number);
  const selectedSurfaces =
    selected.find((item) => item.toothNumber === tooth.number)?.surfaces ?? [];
  const wholeSelected = selectedSurfaces.includes("WHOLE");
  const regions = buildFaceRegions(tooth.number);
  const hasPlanned = tooth.conditions.some((item) => item.phase === "PLANNED");

  const upper = vestibularOnTop(tooth.number);
  const kind = toothKind(tooth.number);
  const anatomy = TOOTH_PATHS[kind];
  const anatomicalView = view ?? (upper ? "vestibular" : "lingual");
  const referenceView = upper
    ? anatomicalView === "palatal"
      ? "upper-palatal"
      : "upper-vestibular"
    : anatomicalView === "vestibular"
      ? "lower-vestibular"
      : "lower-lingual";
  const referenceToothImage =
    tooth.number >= 11 && tooth.number <= 48 && tooth.number % 10 >= 1 && tooth.number % 10 <= 8
      ? `/odontogram/reference-teeth/${tooth.number}-${referenceView}.png`
      : null;
  const crownBox = appearance === "occlusal"
    ? { x: 6, y: 28, w: 52, h: 52 }
    : upper
      ? { x: 8, y: 46, w: 48, h: 58 }
      : { x: 8, y: 6, w: 48, h: 56 };
  const wrapSize = chart
    ? "min-w-[22px] max-w-[40px] flex-1 basis-[26px] shrink"
    : mini
      ? "w-8 shrink-0"
      : compact
        ? "w-11 shrink-0 sm:w-12"
        : "w-12 shrink-0 sm:w-14 sm:flex-1";
  const svgSize = chart
    ? appearance === "occlusal"
      ? "h-10 w-full sm:h-11"
      : "h-[52px] w-full sm:h-14"
    : mini
      ? "h-12 w-full"
      : compact
        ? "h-16 w-full"
        : appearance === "occlusal"
          ? "h-10 w-full sm:h-12"
          : "h-20 w-full sm:h-24";

  return (
    <div className={`group/tooth relative flex flex-col items-center ${wrapSize} ${toothSelected ? "z-10" : ""}`}>
      <div
        className={`relative w-full transition-colors ${toothSelected ? "drop-shadow-[0_0_0_1px_#0066ff]" : ""}`}
      >
        <svg
          viewBox={appearance === "occlusal" ? "0 20 64 72" : "0 0 64 112"}
          className={`touch-manipulation ${svgSize}`}
          role="img"
          aria-label={`Dente ${tooth.number} com faces clicáveis`}
        >
          <defs>
            <linearGradient id={`root-${tooth.number}`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#c7aa83" />
              <stop offset="0.28" stopColor="#f6ebd8" />
              <stop offset="0.72" stopColor="#fff9ed" />
              <stop offset="1" stopColor="#c6ad8d" />
            </linearGradient>
            <linearGradient id={`enamel-${tooth.number}`} x1="0" x2="0.8" y1="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.52" stopColor="#f8f7f2" />
              <stop offset="1" stopColor="#d8d4c9" />
            </linearGradient>
            <clipPath id={`crown-${tooth.number}-${appearance}`}>
              {appearance === "occlusal" ? (
                <path d={OCCLUSAL_PATHS[kind]} transform={`translate(${crownBox.x} ${crownBox.y}) scale(${crownBox.w / 50} ${crownBox.h / 50})`} />
              ) : (
                <path d={anatomy.crown} transform={upper ? undefined : "translate(0 112) scale(1 -1)"} />
              )}
            </clipPath>
          </defs>
          {appearance === "occlusal" ? (
            <g transform={`translate(${crownBox.x} ${crownBox.y}) scale(${crownBox.w / 50} ${crownBox.h / 50})`}>
              <path d={OCCLUSAL_PATHS[kind]} fill={`url(#enamel-${tooth.number})`} stroke="#bcae98" strokeWidth="1.1" vectorEffect="non-scaling-stroke" />
              <path d="M16 24Q24 20 32 24Q40 20 48 24M32 12Q29 24 32 39M20 33Q26 29 32 32Q38 29 44 33" fill="none" stroke="#c7b9a3" strokeWidth="0.8" vectorEffect="non-scaling-stroke" opacity="0.85" />
            </g>
          ) : referenceToothImage ? (
            <image
              href={referenceToothImage}
              x="0"
              y="0"
              width="64"
              height="112"
              preserveAspectRatio="xMidYMid meet"
            />
          ) : (
            <g transform={upper ? undefined : "translate(0 112) scale(1 -1)"}>
              <path d={anatomy.body} fill={`url(#root-${tooth.number})`} stroke="#b7aa96" strokeWidth="1.2" strokeLinejoin="round" />
              {kind === "molar" ? (
                <g fill="none" stroke="#c8b89f" strokeWidth="1.1" strokeLinecap="round" opacity="0.78">
                  <path d="M23 54c-2-15 3-30 4-43" />
                  <path d="M41 54c2-15-3-30-4-43" />
                  <path d="M32 51V7" />
                </g>
              ) : kind === "premolar" ? (
                <path d="M32 54c-1-15 1-29 0-43" fill="none" stroke="#c8b89f" strokeWidth="0.9" strokeLinecap="round" opacity="0.65" />
              ) : null}
              <path d={anatomy.crown} fill={`url(#enamel-${tooth.number})`} stroke="#c8bda9" strokeWidth="0.8" />
            </g>
          )}

          {appearance === "occlusal" ? <g clipPath={`url(#crown-${tooth.number}-occlusal`}>{regions.map((region) => {
            const isSelected = faceIsSelected(selectedSurfaces, region.surface);
            const hint = faceClinicalHint(tooth, region.surface);
            const fill = faceClinicalFill(hint, isSelected);

            return (
              <g key={region.surface}>
                <polygon
                  points={mapPoints(region.points, crownBox)}
                  fill={fill}
                  stroke={isSelected ? "#0066ff" : "#8d7f6c"}
                  strokeOpacity={isSelected ? 0.95 : 0.45}
                  strokeWidth={isSelected ? 1.6 : 0.6}
                  className="pointer-events-none"
                />
                <polygon
                  points={mapPoints(region.hitPoints, crownBox)}
                  fill="transparent"
                  className="cursor-pointer hover:fill-primary/15 focus:outline-none"
                  role="button"
                  tabIndex={0}
                  aria-label={`Dente ${tooth.number} — Face ${SURFACE_LABELS[region.surface]}`}
                  aria-pressed={isSelected}
                  onClick={(event) =>
                    onSelectFace(
                      tooth.number,
                      region.surface,
                      event.shiftKey || event.metaKey || event.ctrlKey,
                    )
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onSelectFace(tooth.number, region.surface, event.shiftKey || event.metaKey || event.ctrlKey);
                    }
                  }}
                >
                  <title>{`Face ${SURFACE_LABELS[region.surface]}`}</title>
                </polygon>
                {mini ? null : (
                  <text
                    x={crownBox.x + (region.labelX / 50) * crownBox.w}
                    y={crownBox.y + (region.labelY / 50) * crownBox.h}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="pointer-events-none select-none fill-muted-foreground text-[7px] font-semibold"
                    aria-hidden="true"
                  >
                    {region.shortLabel}
                  </text>
                )}
              </g>
            );
          })}</g> : null}
        </svg>

        {hasPlanned ? (
          <span
            className="absolute right-0.5 top-0.5 size-1.5 rounded-full bg-destructive"
            aria-hidden="true"
          />
        ) : null}
      </div>

      {showNumber ? <button
        type="button"
        aria-label={`Dente ${tooth.number} — ${SURFACE_LABELS.WHOLE}`}
        aria-pressed={wholeSelected}
        title={SURFACE_LABELS.WHOLE}
        className={`mt-0.5 inline-flex touch-manipulation items-center justify-center rounded px-0.5 font-semibold tabular-nums transition-colors hover:bg-primary/15 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          mini
            ? "min-h-6 min-w-6 text-[9px] text-muted-foreground"
            : compact
              ? "min-h-8 min-w-8 text-[10px] text-muted-foreground sm:min-h-0 sm:min-w-0"
              : "min-h-8 min-w-8 text-[11px] text-muted-foreground sm:min-h-0 sm:min-w-0 xl:text-xs"
        } ${wholeSelected ? "bg-primary/20 text-primary" : ""}`}
        onClick={(event) =>
          onSelectWhole(tooth.number, event.shiftKey || event.metaKey || event.ctrlKey)
        }
      >
        {tooth.number}
      </button> : <span className="h-1" aria-hidden="true" />}
    </div>
  );
}
