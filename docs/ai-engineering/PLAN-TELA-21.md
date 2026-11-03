# Plano ECC — Tela 21 (Odontograma)

**Referência:** `docs/referencia/telas/tela_21.png` · **Rota:** `/app/patients/[id]?tab=odontograma`

## Reutilização

- `OdontogramView` (`embedded`) + `OdontogramCanvas` (`variant="chart"`, 6 vistas FDI)
- `odontogram.service.ts`, actions, DTOs, `ToothPanel` (dialogo Adicionar procedimento)
- Fixture E2E `VIS-T21` (2 procedimentos de arcada, sem alterar seed)

## Decisões

- Layout prontuário: grid esquerda (chart) / direita (procedimentos), conforme S18.
- Dentição: select Permanente/Decídua + toggle **Dentição mista** → filtro `BOTH` (somente visualização).
- Coluna Dente: `formatOdontogramProcedureSite` + prefixo `ARCADA:` em notas (fixture).
- Impressão: `window.print()` em `#bos-odontogram-print`; rota `/app/odontogram` para expandir.
- Seleção não persiste dados; mutações via rascunho + Salvar (serviço existente).

## Testes

- Vitest: `odontogram-chart-display.test.ts`
- Integração: `chart-21-visual-fixture.integration.test.ts`
- E2E: `patient-chart-21-odontogram.spec.ts` + `compare-chart-21-odontogram.mjs`

## Status (27/10/2026)

**APROVADO** para a etapa atual (revisão visual na tela 21). Funcionalidade e integridade clínica validadas; 52 FDI e `ensureAllTeeth` cobertos por testes. Visual aprovado na versão atual — **não** equivale a identidade pixel a pixel (~12,18% vs referência). Refinamento estético (dentes, espaçamento, UX) fica para etapa futura dedicada, sem regressão clínica.
