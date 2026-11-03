import { describe, expect, it } from "vitest";
import { hasPermission } from "@/shared/lib/rbac";
import {
  CHART_TAB_CLASS,
  PATIENT_CHART_COPY,
  PATIENT_CHART_HEADER_ICONS,
  PATIENT_CHART_TABS,
  chartIconTooltip,
  chartInitials,
  chartPhoneLabel,
  namesMatchForDelete,
  resolveChartTab,
  whatsappHref,
} from "./patient-chart";

describe("ficha do paciente 2.0", () => {
  it("mostra as 12 abas da referência, nesta ordem", () => {
    expect(PATIENT_CHART_TABS.map((tab) => tab.label)).toEqual([
      "Visão Geral",
      "Orçamentos",
      "Financeiro",
      "Fotos",
      "Plano e Ficha Clínica",
      "Fichas Especialidades",
      "Odontograma",
      "Anamnese",
      "Documentos",
      "Exames",
      "Recibos",
      "Agendamentos",
    ]);
  });

  it("marca a aba ativa com texto de 18 px e sublinhado de 3 px na base da aba", () => {
    expect(CHART_TAB_CLASS).toContain("text-[18px]");
    expect(CHART_TAB_CLASS).toContain("px-5");
    expect(CHART_TAB_CLASS).toContain("border-b-[3px]");
    expect(CHART_TAB_CLASS).toContain("data-[state=active]:border-primary");
    expect(CHART_TAB_CLASS).toContain("data-[state=active]:text-primary");
  });

  it("usa a primeira e a última palavra do nome no avatar", () => {
    expect(chartInitials("ROSANGELA BARBOSA OLIVEIRA DE LIMA")).toBe("RL");
    expect(chartInitials("Ana")).toBe("A");
  });

  it("mostra o telefone com DDI ou o texto de ausência", () => {
    expect(chartPhoneLabel("43996789952")).toBe("+55 (43) 99678-9952");
    expect(chartPhoneLabel(null)).toBe(PATIENT_CHART_COPY.noPhone);
    expect(chartPhoneLabel("")).toBe("Não informado");
  });

  it("abre o WhatsApp com DDI e exige o nome completo para excluir", () => {
    expect(whatsappHref("43996789952")).toBe("https://wa.me/5543996789952");
    expect(whatsappHref("+55 (43) 99678-9952")).toBe("https://wa.me/5543996789952");
    expect(
      namesMatchForDelete("rosangela barbosa oliveira de lima", "ROSANGELA BARBOSA OLIVEIRA DE LIMA"),
    ).toBe(true);
    expect(namesMatchForDelete("Rosangela", "ROSANGELA BARBOSA OLIVEIRA DE LIMA")).toBe(false);
  });

  it("liga lixeira, inativar, imprimir e copiar; monitor e globo ficam em breve", () => {
    expect(PATIENT_CHART_HEADER_ICONS.map((icon) => icon.mode)).toEqual([
      "action",
      "action",
      "action",
      "soon",
      "soon",
      "action",
    ]);
    expect(chartIconTooltip("soon")).toBe("Em breve");
  });

  it("aceita os nomes antigos de aba sem inventar uma aba nova", () => {
    expect(resolveChartTab("agenda")).toBe("agenda");
    expect(resolveChartTab("anotacoes")).toBe("resumo");
    expect(resolveChartTab("desconhecida")).toBe("resumo");
  });

  it("nega gestão a quem só pode consultar e nega a leitura a quem não tem a permissão", () => {
    expect(hasPermission("EMPLOYEE", "patients:view")).toBe(true);
    expect(hasPermission("EMPLOYEE", "patients:manage")).toBe(false);
    expect(hasPermission("EMPLOYEE", "patients:delete")).toBe(false);
    expect(hasPermission("MANAGER", "patients:manage")).toBe(true);
    expect(hasPermission("MANAGER", "patients:delete")).toBe(true);
    expect(PATIENT_CHART_COPY.forbidden).toBe("Você não tem permissão para acessar este módulo");
    expect(PATIENT_CHART_COPY.notFound).toBe("Dados não encontrados.");
  });
});
