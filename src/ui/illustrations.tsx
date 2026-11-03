import type { SVGProps } from "react";

export type IllustrationKind = "agenda" | "fotos" | "dados" | "busca" | "anamnese";

// Ilustrações SVG de estado vazio, 160x120, só com cores dos tokens (laranja/chumbo) para manter a identidade.
const TINT = "var(--primary-tint)";
const PRIMARY = "var(--primary)";
const INK = "#3f424a";
const LINE = "var(--border-strong)";

function Frame({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 160 120" width={160} height={120} fill="none" aria-hidden focusable="false" {...props}>
      <ellipse cx="80" cy="108" rx="52" ry="6" fill="#000" opacity="0.05" />
      {children}
    </svg>
  );
}

function Agenda(props: SVGProps<SVGSVGElement>) {
  return (
    <Frame {...props}>
      <rect x="32" y="22" width="96" height="80" rx="10" fill="#fff" stroke={LINE} strokeWidth="2" />
      <path d="M32 40h96v-8a10 10 0 0 0-10-10H42a10 10 0 0 0-10 10z" fill={PRIMARY} />
      <rect x="52" y="14" width="6" height="16" rx="3" fill={INK} />
      <rect x="102" y="14" width="6" height="16" rx="3" fill={INK} />
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3].map((c) => (
          <rect key={`${r}-${c}`} x={44 + c * 21} y={50 + r * 16} width="14" height="10" rx="3" fill={r === 1 && c === 2 ? PRIMARY : TINT} />
        )),
      )}
    </Frame>
  );
}

function Fotos(props: SVGProps<SVGSVGElement>) {
  return (
    <Frame {...props}>
      <rect x="28" y="28" width="104" height="72" rx="10" fill="#fff" stroke={LINE} strokeWidth="2" />
      <circle cx="56" cy="52" r="9" fill={TINT} />
      <path d="M28 88l30-26 22 18 16-12 36 28v4a10 10 0 0 1-10 10H38a10 10 0 0 1-10-10z" fill={TINT} />
      <path d="M80 80l16-12 36 28" stroke={PRIMARY} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="120" cy="34" r="12" fill={PRIMARY} />
      <path d="M120 28v12M114 34h12" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </Frame>
  );
}

function Dados(props: SVGProps<SVGSVGElement>) {
  return (
    <Frame {...props}>
      <rect x="34" y="20" width="92" height="84" rx="10" fill="#fff" stroke={LINE} strokeWidth="2" />
      <rect x="46" y="34" width="40" height="8" rx="4" fill={INK} />
      <rect x="46" y="52" width="68" height="6" rx="3" fill={TINT} />
      <rect x="46" y="66" width="56" height="6" rx="3" fill={TINT} />
      <rect x="46" y="80" width="62" height="6" rx="3" fill={TINT} />
      <circle cx="114" cy="86" r="14" fill={PRIMARY} />
      <path d="M114 79v8M114 92v.5" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </Frame>
  );
}

function Anamnese(props: SVGProps<SVGSVGElement>) {
  return (
    <Frame {...props}>
      <rect x="44" y="18" width="72" height="88" rx="8" fill="#fff" stroke={LINE} strokeWidth="2" />
      <rect x="58" y="12" width="44" height="14" rx="4" fill={TINT} stroke={LINE} strokeWidth="1.5" />
      {[0, 1, 2, 3].map((row) => (
        <g key={row}>
          <rect x="54" y={38 + row * 14} width="10" height="10" rx="2" fill={row === 0 ? PRIMARY : TINT} />
          <rect x="70" y={41 + row * 14} width="34" height="5" rx="2.5" fill={TINT} />
        </g>
      ))}
      <circle cx="112" cy="88" r="16" fill={PRIMARY} />
      <path d="M112 80v16M104 88h16" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </Frame>
  );
}

function Busca(props: SVGProps<SVGSVGElement>) {
  return (
    <Frame {...props}>
      <rect x="30" y="26" width="84" height="66" rx="10" fill="#fff" stroke={LINE} strokeWidth="2" />
      <rect x="42" y="40" width="36" height="7" rx="3.5" fill={TINT} />
      <rect x="42" y="56" width="56" height="7" rx="3.5" fill={TINT} />
      <circle cx="104" cy="74" r="18" fill="#fff" stroke={PRIMARY} strokeWidth="5" />
      <path d="M117 87l16 16" stroke={INK} strokeWidth="6" strokeLinecap="round" />
    </Frame>
  );
}

const ILLUSTRATIONS = {
  agenda: Agenda,
  fotos: Fotos,
  dados: Dados,
  busca: Busca,
  anamnese: Anamnese,
} satisfies Record<
  IllustrationKind,
  (props: SVGProps<SVGSVGElement>) => React.JSX.Element
>;

export function Illustration({ kind, ...props }: { kind: IllustrationKind } & SVGProps<SVGSVGElement>) {
  const Component = ILLUSTRATIONS[kind];
  return <Component {...props} />;
}
