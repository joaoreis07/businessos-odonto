import type { SVGProps } from "react";

// Ícones da Home (tela_1.png) que não existem no lucide-react: mesmo traço, 24x24, currentColor.
function base(props: SVGProps<SVGSVGElement>) {
  return {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    ...props,
  };
}

/** Calendário com grade 3x3 e argolas. */
export function CalendarGridIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M8 3v3M16 3v3" />
      <rect x="4" y="5" width="16" height="16" rx="3.5" />
      <path d="M4 11h16M4 16h16M9.3 11v10M14.7 11v10" />
    </svg>
  );
}

/** Quadrado arredondado com cifrão. */
export function SquareDollarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
      <path d="M14.5 9.2c-.4-.9-1.3-1.4-2.5-1.4-1.5 0-2.5.7-2.5 1.8 0 2.6 5 1.3 5 3.9 0 1.1-1 1.9-2.5 1.9-1.3 0-2.2-.6-2.6-1.5M12 6.2v1.6M12 16.4v1.4" />
    </svg>
  );
}
