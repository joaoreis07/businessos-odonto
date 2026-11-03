"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { SectionCard } from "@/shared/components/section-card";
import { listSettingsAuditLogAction } from "../actions/settings.actions";

type AuditRow = {
  id: string;
  action: string;
  entity: string | null;
  entityId: string | null;
  createdAt: Date;
  user: { name: string | null; email: string | null } | null;
};

export function SecurityAuditPanel() {
  const [rows, setRows] = useState<AuditRow[]>([]);

  useEffect(() => {
    void listSettingsAuditLogAction().then((result) => {
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setRows(result.data);
    });
  }, []);

  const fmt = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });

  return (
    <div className="space-y-4">
      <SectionCard title="Segurança" description="Autenticação e isolamento">
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>Autenticação via Auth.js (credenciais na rota de login).</li>
          <li>RBAC aplicado no servidor em actions e páginas.</li>
          <li>Isolamento multi-tenant por companyId da sessão.</li>
          <li>Senhas não são exibidas nem alteradas nesta tela.</li>
        </ul>
      </SectionCard>

      <SectionCard title="Histórico administrativo" description="AuditLog do módulo settings">
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum registro recente.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {rows.map((row) => (
              <li key={row.id} className="rounded-lg border border-border px-3 py-2">
                <p className="font-medium text-foreground">{row.action}</p>
                <p className="text-xs text-muted-foreground">
                  {fmt.format(new Date(row.createdAt))} ·{" "}
                  {row.user?.name ?? row.user?.email ?? "Sistema"} · {row.entity ?? "—"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}
