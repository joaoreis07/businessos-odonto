export type HomeShortcutKey = "agenda" | "patients" | "finance";

export type HomeShortcut = {
  key: HomeShortcutKey;
  href: string;
  label: string;
  description: string;
};

const COPY: Record<HomeShortcutKey, { label: string; description: string }> = {
  agenda: { label: "Agenda", description: "Agende, remarque e crie alertas de retorno." },
  patients: { label: "Pacientes", description: "Acesse prontuários e detalhes dos tratamentos." },
  finance: { label: "Financeiro", description: "Controle entradas e saídas da sua clínica." },
};

function shortcut(key: HomeShortcutKey, href: string): HomeShortcut {
  return { key, href, label: COPY[key].label, description: COPY[key].description };
}

export const DEMO_HOME_SHORTCUTS: HomeShortcut[] = [
  shortcut("agenda", "/demonstracao/agenda"),
  shortcut("patients", "/demonstracao/pacientes"),
  shortcut("finance", "/demonstracao/financeiro"),
];

export const APP_HOME_SHORTCUTS: HomeShortcut[] = [
  shortcut("agenda", "/app/agenda"),
  shortcut("patients", "/app/patients"),
  shortcut("finance", "/app/finance"),
];

/** Mantém só os atalhos cujo módulo o usuário pode ver. A ordem da lista de entrada é preservada. */
export function visibleHomeShortcuts(
  shortcuts: readonly HomeShortcut[],
  allowed: Record<HomeShortcutKey, boolean>,
): HomeShortcut[] {
  return shortcuts.filter((item) => allowed[item.key]);
}
