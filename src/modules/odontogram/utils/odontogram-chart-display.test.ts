import { describe, expect, it } from "vitest";
import {
  PERMANENT_LOWER,
  PERMANENT_UPPER,
} from "./fdi-notation";
import {
  CHART_PERMANENT_VIEW_ROWS,
  archSiteNote,
  deciduousArchTeeth,
  flattenOdontogramProcedures,
  formatOdontogramProcedureSite,
  mergeOdontogramTeethForDisplay,
  permanentArchTeeth,
} from "./odontogram-chart-display";

describe("formatOdontogramProcedureSite", () => {
  it("usa prefixo ARCADA: nas notas quando presente", () => {
    expect(
      formatOdontogramProcedureSite(11, ["WHOLE"], archSiteNote("Arcada Superior")),
    ).toBe("Arcada Superior");
  });

  it("numera FDI quando não há arcada", () => {
    expect(formatOdontogramProcedureSite(36, ["OCCLUSAL"], null)).toBe("36");
  });

  it("infere arcada superior para WHOLE em quadrante permanente superior", () => {
    expect(formatOdontogramProcedureSite(18, ["WHOLE"], null)).toBe("Arcada Superior");
  });
});

describe("mergeOdontogramTeethForDisplay", () => {
  it("preenche 32 dentes permanentes quando o servidor retorna só alguns registros", () => {
    const merged = mergeOdontogramTeethForDisplay(
      [
        {
          id: "t11",
          number: 11,
          conditions: [],
          procedures: [],
          observations: [],
        },
        {
          id: "t41",
          number: 41,
          conditions: [],
          procedures: [],
          observations: [],
        },
      ],
      "PERMANENT",
    );
    expect(merged).toHaveLength(32);
    expect(merged.map((tooth) => tooth.number)).toEqual([...PERMANENT_UPPER, ...PERMANENT_LOWER]);
    expect(merged.find((tooth) => tooth.number === 11)?.id).toBe("t11");
    expect(merged.find((tooth) => tooth.number === 36)?.id).toBe("display-slot-36");
  });

  it("mantém ordem FDI por arcada para as seis fileiras permanentes", () => {
    expect(CHART_PERMANENT_VIEW_ROWS).toHaveLength(6);
    expect(permanentArchTeeth("upper")).toEqual(PERMANENT_UPPER);
    expect(permanentArchTeeth("lower")).toEqual(PERMANENT_LOWER);
    expect(permanentArchTeeth("upper")).toHaveLength(16);
    expect(deciduousArchTeeth("upper")).toHaveLength(10);
  });
});

describe("flattenOdontogramProcedures", () => {
  it("ordena por data decrescente", () => {
    const rows = flattenOdontogramProcedures([
      {
        number: 11,
        procedures: [
          {
            id: "a",
            surfaces: [],
            notes: null,
            code: "X",
            title: "Antigo",
            createdAt: "2025-01-01T00:00:00.000Z",
          },
        ],
      },
      {
        number: 41,
        procedures: [
          {
            id: "b",
            surfaces: [],
            notes: null,
            code: "Y",
            title: "Novo",
            createdAt: "2025-05-05T00:00:00.000Z",
          },
        ],
      },
    ]);
    expect(rows[0]?.id).toBe("b");
  });
});
