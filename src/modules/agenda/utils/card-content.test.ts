import { describe, expect, it } from "vitest";
import { agendaCardPieces, formatBlockDuration } from "./card-content";

const full = {
  statusLabel: "Confirmado",
  procedure: "Restauração",
  financialPending: true,
  healthAlert: "Alergia",
  note: "Observação",
  phone: "+55 43 99999-0000",
  durationLabel: "2 h",
};

describe("agendaCardPieces", () => {
  it.each([59, 60, 99, 100, 159, 160])("faixa estreita em %i px mostra só nome, horário e chips", (heightPx) => {
    expect(agendaCardPieces({ heightPx, narrow: true, ...full })).toEqual(["name", "time", "chips"]);
  });

  it("abaixo de 60 px mantém nome e horário com procedimento", () => {
    expect(agendaCardPieces({ heightPx: 59, narrow: false, ...full })).toEqual(["name", "time-procedure"]);
  });

  it("em 60 px acrescenta o status e ainda não abre a linha de procedimento", () => {
    expect(agendaCardPieces({ heightPx: 60, narrow: false, ...full })).toEqual(["name", "time-procedure", "status"]);
  });

  it("em 99 px continua sem a linha própria de procedimento", () => {
    expect(agendaCardPieces({ heightPx: 99, narrow: false, ...full })).toEqual(["name", "time-procedure", "status"]);
  });

  it("em 100 px acrescenta procedimento e chips", () => {
    expect(agendaCardPieces({ heightPx: 100, narrow: false, ...full })).toEqual([
      "name",
      "time-procedure",
      "status",
      "procedure",
      "chips",
    ]);
  });

  it("em 159 px ainda não mostra o rodapé", () => {
    expect(agendaCardPieces({ heightPx: 159, narrow: false, ...full })).not.toContain("footer");
  });

  it("em 160 px mostra telefone e duração no rodapé", () => {
    expect(agendaCardPieces({ heightPx: 160, narrow: false, ...full })).toContain("footer");
  });

  it("não inventa status, chips nem rodapé quando o dado não existe", () => {
    expect(agendaCardPieces({ heightPx: 180, narrow: false, procedure: "Limpeza" })).toEqual([
      "name",
      "time-procedure",
      "procedure",
    ]);
  });
});

describe("formatBlockDuration", () => {
  it("formata duas horas", () => {
    expect(formatBlockDuration("11:00", "13:00")).toBe("2 h");
  });

  it("formata uma hora e meia", () => {
    expect(formatBlockDuration("09:30", "11:00")).toBe("1 h 30 min");
  });
});
