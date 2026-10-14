import { describe, expect, it } from "vitest";
import { APP_HOME_SHORTCUTS, visibleHomeShortcuts } from "./home-shortcuts";

const none = { agenda: false, patients: false, finance: false };

describe("visibleHomeShortcuts", () => {
  it("esconde o atalho de quem não tem permissão", () => {
    const visible = visibleHomeShortcuts(APP_HOME_SHORTCUTS, {
      agenda: true,
      patients: false,
      finance: true,
    });
    expect(visible.map((shortcut) => shortcut.key)).toEqual(["agenda", "finance"]);
  });

  it("não mostra atalho quando todas as permissões são falsas", () => {
    expect(visibleHomeShortcuts(APP_HOME_SHORTCUTS, none)).toEqual([]);
  });

  it("mantém a ordem agenda, pacientes, financeiro", () => {
    const visible = visibleHomeShortcuts(APP_HOME_SHORTCUTS, {
      agenda: true,
      patients: true,
      finance: true,
    });
    expect(visible.map((shortcut) => shortcut.key)).toEqual(["agenda", "patients", "finance"]);
  });
});
