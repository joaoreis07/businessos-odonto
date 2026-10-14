import { describe, expect, it } from "vitest";
import {
  DEMO_REFERENCE_APPOINTMENTS,
  getReferenceAgendaCounts,
  getReferenceCardGeometry,
  getReferenceCardLanes,
  getReferenceLaneStyle,
} from "./agenda-reference-seed";

// Acentos escritos como escape Unicode para não depender da codificação do arquivo.
const INES = "In\u00eas Pinheiro";
const WHATSAPP_NOTE = "Prefer\u00eancia por WhatsApp";

const patient = (name: string) => {
  const found = DEMO_REFERENCE_APPOINTMENTS.find((item) => item.patientName === name);
  if (!found) throw new Error(`Paciente de referência não encontrado: ${name}`);
  return found;
};

describe("seed da agenda de referência", () => {
  it("tem a contagem de compromissos por dia da referência", () => {
    expect(getReferenceAgendaCounts()).toEqual([16, 7, 6, 4, 10]);
  });

  it("calcula topo e altura dos cards", () => {
    expect(getReferenceCardGeometry(patient("Beatriz Lemos"))).toEqual({ top: 1, height: 38 });
    expect(getReferenceCardGeometry(patient("Solange do Carmo"))).toEqual({ top: 161, height: 78 });
    expect(getReferenceCardGeometry(patient(INES))).toEqual({ top: 241, height: 158 });
    expect(getReferenceCardGeometry(patient("Jose Carlos Santos"))).toEqual({ top: 121, height: 118 });
    expect(getReferenceCardGeometry(patient("Gabriel Alves"))).toEqual({ top: 701, height: 58 });
  });

  it("posiciona a sobreposição de segunda-feira em duas faixas", () => {
    const lanes = getReferenceCardLanes([patient(INES), patient("Paulo Souza"), patient("Helena Castro")]);
    const lane = (name: string) => {
      const entry = lanes.find((candidate) => candidate.item.patientName === name);
      if (!entry) throw new Error(`Faixa não encontrada: ${name}`);
      return entry;
    };

    expect(lane(INES).lane).toBe(0);
    expect(getReferenceLaneStyle(lane(INES).lane, lane(INES).laneCount)).toEqual({ left: 0, width: 62, zIndex: 1 });
    for (const name of ["Paulo Souza", "Helena Castro"]) {
      expect(lane(name).lane).toBe(1);
      expect(getReferenceLaneStyle(lane(name).lane, lane(name).laneCount)).toEqual({ left: 63, width: 36, zIndex: 2 });
    }
  });

  it("preserva dados financeiros e observações da referência", () => {
    expect(patient("Carlos Eduardo").financialOk).toBe(false);
    expect(patient("Carlos Eduardo").notes).toBe(WHATSAPP_NOTE);
  });

  it("usa um único profissional por dia", () => {
    for (const day of [1, 2, 3, 4, 5]) {
      const professionals = new Set(DEMO_REFERENCE_APPOINTMENTS.filter((item) => item.day === day).map((item) => item.professionalId));
      expect(professionals.size).toBe(1);
    }
  });

  it.each([
    ["Adroaldo Alves", "Rodrigo Aparecido"],
    ["Rodrigo dos Santos", "Regiel de Souza"],
  ])("agrupa %s e %s em duas faixas", (first, second) => {
    const positioned = getReferenceCardLanes([patient(first), patient(second)]);
    expect(new Set(positioned.map((entry) => entry.laneCount)).size).toBe(1);
    expect(positioned[0].laneCount).toBe(2);
  });

  it("distribui três cards sobrepostos em três faixas", () => {
    const base = patient(INES);
    const three = ["a", "b", "c"].map((patientName, index) => ({
      ...base,
      id: `overlap-${index}`,
      patientName,
      start: base.start + index * 0.1,
      span: 2,
    }));
    const lanes = getReferenceCardLanes(three);
    expect(lanes.map((entry) => entry.lane).sort()).toEqual([0, 1, 2]);
    expect(lanes.every((entry) => entry.laneCount === 3)).toBe(true);
  });
});
