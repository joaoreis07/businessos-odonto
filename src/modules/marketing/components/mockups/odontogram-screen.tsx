import { AppWindow } from "./app-window";

/**
 * Odontograma (`/app/odontogram`) — notação FDI, 16 dentes por arco divididos
 * na linha média, faces clínicas (M/D/O·I/V/L·P), legenda e painel do dente
 * com os rótulos reais de `CONDITION_CATALOG` e `SURFACE_LABELS`.
 */

const UPPER_RIGHT = [18, 17, 16, 15, 14, 13, 12, 11];
const UPPER_LEFT = [21, 22, 23, 24, 25, 26, 27, 28];
const LOWER_RIGHT = [48, 47, 46, 45, 44, 43, 42, 41];
const LOWER_LEFT = [31, 32, 33, 34, 35, 36, 37, 38];

const LEGEND = [
  { label: "Realizado", color: "#16a34a" },
  { label: "Em andamento", color: "#0066ff" },
  { label: "Pendente", color: "#f59e0b" },
  { label: "Cárie / fratura", color: "#f43f5e" },
  { label: "Ausente", color: "#94a3b8" },
];

/** Faces marcadas por dente: chave = número FDI, valor = face → cor. */
const MARKS: Record<number, Partial<Record<"m" | "d" | "o" | "v" | "l", string>>> = {
  11: { v: "#16a34a" },
  15: { o: "#16a34a" },
  16: { o: "#f43f5e", d: "#f43f5e" },
  24: { v: "#f59e0b" },
  26: { o: "#0066ff", m: "#0066ff" },
  36: { o: "#16a34a", l: "#16a34a" },
  41: { v: "#16a34a" },
  46: { o: "#f59e0b" },
  47: { m: "#f43f5e" },
};

const MISSING = new Set([28, 38]);

const SELECTED = 16;

function Tooth({ number }: { number: number }) {
  const marks = MARKS[number] ?? {};
  const missing = MISSING.has(number);
  const selected = number === SELECTED;
  const face = (key: "m" | "d" | "o" | "v" | "l") => marks[key] ?? "transparent";

  return (
    <span className="flex shrink-0 flex-col items-center gap-[2px]">
      <span
        className={`relative grid size-[18px] grid-cols-3 grid-rows-3 overflow-hidden rounded-[2px] border ${
          selected ? "border-primary ring-1 ring-primary/60" : "border-border-strong"
        }`}
        aria-hidden
      >
        {missing ? (
          <span className="absolute inset-0 bg-muted-foreground/25">
            <svg viewBox="0 0 10 10" className="size-full text-muted-foreground/70">
              <path d="M1 1 L9 9 M9 1 L1 9" stroke="currentColor" strokeWidth="1" fill="none" />
            </svg>
          </span>
        ) : (
          <>
            <span />
            <span style={{ background: face("v") }} className="border-b border-border/60" />
            <span />
            <span style={{ background: face("m") }} className="border-r border-border/60" />
            <span style={{ background: face("o") }} />
            <span style={{ background: face("d") }} className="border-l border-border/60" />
            <span />
            <span style={{ background: face("l") }} className="border-t border-border/60" />
            <span />
          </>
        )}
      </span>
      <span className="font-mono text-[6px] text-muted-foreground">{number}</span>
    </span>
  );
}

function Arch({ label, right, left }: { label: string; right: number[]; left: number[] }) {
  return (
    <div className="min-w-0">
      <p className="mb-1 text-[7px] font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <div className="flex items-start gap-[7px]">
        <div className="flex gap-[3px]">
          {right.map((number) => (
            <Tooth key={number} number={number} />
          ))}
        </div>
        <span className="mt-[2px] h-[18px] w-px shrink-0 bg-border-strong" aria-hidden />
        <div className="flex gap-[3px]">
          {left.map((number) => (
            <Tooth key={number} number={number} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function OdontogramScreen({ className }: { className?: string }) {
  return (
    <AppWindow active="Pacientes" className={className}>
      <div className="mb-2 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[12px] font-semibold tracking-[-0.02em] text-foreground">
            Odontograma clínico
          </p>
          <p className="mt-[2px] truncate font-mono text-[7px] text-muted-foreground">
            FDI · versão clínica 3
          </p>
        </div>
        <span className="hidden shrink-0 items-center gap-[2px] rounded-md border border-border p-[2px] sm:flex">
          {["Permanente", "Decídua", "Ambas"].map((option) => (
            <span
              key={option}
              className={`rounded-[3px] px-1.5 py-[2px] text-[6px] ${
                option === "Permanente"
                  ? "bg-primary font-semibold text-primary-foreground"
                  : "text-muted-foreground"
              }`}
            >
              {option}
            </span>
          ))}
        </span>
      </div>

      <div className="grid gap-1.5 @min-[34rem]:grid-cols-[minmax(0,1fr)_150px]">
        <div className="surface-card min-w-0 overflow-x-auto p-2">
          <div className="inline-flex flex-col gap-3">
            <Arch label="Arcada superior" right={UPPER_RIGHT} left={UPPER_LEFT} />
            <Arch label="Arcada inferior" right={LOWER_RIGHT} left={LOWER_LEFT} />
          </div>
        </div>

        <div className="surface-card hidden min-w-0 flex-col p-2 @min-[34rem]:flex">
          <p className="text-[9px] font-semibold text-foreground">Dente {SELECTED}</p>
          <p className="mt-[2px] font-mono text-[6px] text-muted-foreground">
            Molar superior direito
          </p>

          <div className="mt-2 space-y-1.5 border-t border-border pt-2">
            <div>
              <span className="block text-[7px] font-medium text-foreground">Cárie</span>
              <span className="block text-[6px] text-muted-foreground">Oclusal, Distal</span>
            </div>
            <div>
              <span className="block text-[7px] font-medium text-foreground">Restauração</span>
              <span className="block text-[6px] text-muted-foreground">Oclusal</span>
            </div>
          </div>

          <div className="mt-auto space-y-1 pt-2">
            <span className="block rounded-md border border-border px-1.5 py-[3px] text-center text-[6px] text-muted-foreground">
              Adicionar ao plano
            </span>
            <span className="block rounded-md bg-primary px-1.5 py-[3px] text-center text-[6px] font-semibold text-primary-foreground">
              Criar orçamento
            </span>
          </div>
        </div>
      </div>

      <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
        {LEGEND.map(({ label, color }) => (
          <span key={label} className="flex items-center gap-1 text-[6px] text-muted-foreground">
            <span
              className="size-[6px] shrink-0 rounded-[1px]"
              style={{ background: color }}
              aria-hidden
            />
            {label}
          </span>
        ))}
        <span className="ml-auto hidden font-mono text-[6px] text-muted-foreground sm:block">
          Faces: M · D · O/I · V · L/P
        </span>
      </div>
    </AppWindow>
  );
}
