"use client";

import { buildPermissionMatrix } from "@/shared/lib/rbac-matrix";
import { roleLabel } from "@/shared/lib/membership-admin";
import { SectionCard } from "@/shared/components/section-card";

const matrix = buildPermissionMatrix();

export function PermissionMatrixPanel() {
  return (
    <SectionCard
      title="Matriz de permissões por cargo"
      description="Permissões efetivas no servidor (RBAC). Alterações individuais por ação ainda não estão disponíveis — use o cargo do usuário."
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th className="p-2 font-medium">Módulo</th>
              {matrix.roles.map((role) => (
                <th key={role} className="p-2 font-medium">
                  {roleLabel(role)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.modules.map((mod) => (
              <tr key={mod} className="border-b border-border/70 align-top">
                <td className="p-2 font-medium text-foreground">{matrix.moduleLabels[mod]}</td>
                {matrix.roles.map((role) => (
                  <td key={role} className="p-2 text-xs text-muted-foreground">
                    {(matrix.cells[role][mod]?.length ?? 0) > 0
                      ? matrix.cells[role][mod].join(", ")
                      : "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}
