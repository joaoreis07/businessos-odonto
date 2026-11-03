# Plano ECC — aba Fotos (tela 17)

**Data:** 22/10/2026 · **Perfil:** planejamento (`ecc-planner` / workflow AI-ENGINEERING)

## Requisitos

- UI alinhada a `tela_17.png` (pastas, estado vazio, botões Câmera + Adicionar).
- Pastas **persistidas** (não session state).
- Upload via `uploadPatientAttachmentAction` + `/api/files/[id]` com RBAC.
- Câmera via `getUserMedia` quando disponível; caso contrário, desabilitada com tooltip.

## Arquivos

| Área | Arquivos |
|------|----------|
| Dados | `PatientPhotoFolder`, `ClinicalAttachment.photoFolderId`, migration |
| Serviço | `patient-photo-folder.service.ts`, ajustes `clinical-record.service` / actions |
| UI | `patient-tabs/photos.tsx` |
| Testes | `patient-photo.utils.test.ts`, E2E visual `patient-chart-17-photos.spec.ts` |

## Riscos

- Tenant/patient: validar pasta e anexo sempre com `companyId` da sessão.
- PHI: arquivos só via rota autenticada; sem URL pública.
- Câmera: permissão do navegador; falha graciosa.

## Critérios de done

- [x] Migração aplicada localmente
- [x] Pastas sobrevivem reload
- [x] Empty state com texto da ref.
- [x] Captura visual + compare script
- [x] `vitest` + `tsc` + build

## Limitações restantes

- Renomear/excluir pasta (soft delete) não implementado; pastas vazias permanecem até etapa futura.
- Comparação visual ~3% difere por identidade azul `#0066FF`, chrome do prontuário e paciente seed ≠ referência PNG.
- `prisma generate` pode falhar com EPERM no Windows se outro processo (ex.: `next dev`) bloquear `query_engine-windows.dll.node`; migração aplicada com client já compatível.
- Testes de integração: `tests/integration/patient-photo-isolation.integration.test.ts` (`pnpm test:integration`; exige Postgres local).
- HTTP `/api/files/[id]`: `tests/integration/api-files-http.integration.test.ts` (Next em `:3000` + `tests/visual/.auth/admin.json` do setup Playwright).
- **Política de leitura de arquivo:** `documents:view` autoriza leitura por **organização** (qualquer anexo do `companyId` da sessão se o id for conhecido); não há ACL por paciente na rota HTTP — alinhado à listagem por `patientId` na UI, não ao download direto por CUID.
- Câmera intraoral depende de permissão do navegador/dispositivo; headless E2E não valida captura.
