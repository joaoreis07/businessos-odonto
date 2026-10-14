import type { SVGProps } from "react";

// Ícones medidos em docs/referencia/telas/tela_1.png. Traço único, cantos arredondados, currentColor
// (o vídeo é a exceção: o vermelho #fa6552 é da própria imagem).
const base = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true as const,
};

function svg(props: SVGProps<SVGSVGElement>) {
  return { ...base, ...props };
}

export function VideoIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svg(props)} stroke="#fa6552">
      <rect x="2.4" y="7" width="13.2" height="10" rx="2" />
      <path d="M15.6 10.1h3.2a1.2 1.2 0 0 1 1.2 1.2v1.4a1.2 1.2 0 0 1-1.2 1.2h-3.2" />
    </svg>
  );
}

export function HeadsetIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svg(props)}>
      <path d="M4.8 13V11.6a7.2 7.2 0 0 1 14.4 0V13" />
      <rect x="2.6" y="12.4" width="3.6" height="5.4" rx="1.1" />
      <rect x="17.8" y="12.4" width="3.6" height="5.4" rx="1.1" />
      <path d="M19.6 17.8c0 2.2-1.5 3.4-3.6 3.4h-.8" />
    </svg>
  );
}

export function ChatIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svg(props)}>
      <path d="M6 6.4h12.2a2 2 0 0 1 2 2v7.2a2 2 0 0 1-2 2H9.2L5.2 21v-3.2" />
      <path d="M5.2 17.6V8.4a2 2 0 0 1 2-2" />
    </svg>
  );
}

export function BellIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svg(props)}>
      <path d="M6.4 16.2c.2-1.4.8-2.4 1.5-4.2C8.8 9.6 9.6 6.6 12 6.6s3.2 3 4.1 5.4c.7 1.8 1.3 2.8 1.5 4.2" />
      <path d="M4.8 16.2h14.4" />
      <path d="M10.7 18.5a1.3 1.3 0 0 0 2.6 0" />
    </svg>
  );
}

export function CalendarCardIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svg(props)}>
      <rect x="3.5" y="5.2" width="17" height="15.2" rx="3" />
      <path d="M8 3.4v3.4M16 3.4v3.4M3.5 9.4h17" />
      <path d="M9.2 9.4v11M14.8 9.4v11M3.5 13.6h17M3.5 17.4h17" />
    </svg>
  );
}

export function PatientCardIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svg(props)}>
      <rect x="3.4" y="3.4" width="17.2" height="17.2" rx="4.2" />
      <circle cx="12" cy="10" r="2.3" />
      <path d="M7.4 17.2c.8-2.2 2.4-3.2 4.6-3.2s3.8 1 4.6 3.2" />
    </svg>
  );
}

export function FinanceCardIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svg(props)}>
      <rect x="3.4" y="3.4" width="17.2" height="17.2" rx="4.2" />
      <path d="M14.4 8.6c-.5-1-1.5-1.5-2.6-1.5-1.6 0-2.6.8-2.6 1.9 0 2.7 5.2 1.4 5.2 4.1 0 1.2-1.1 2-2.6 2-1.3 0-2.3-.6-2.7-1.6" />
      <path d="M12 5.8v1.4M12 16.6v1.4" />
    </svg>
  );
}
