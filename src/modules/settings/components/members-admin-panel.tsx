"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import type { Role } from "@prisma/client";
import { toast } from "sonner";
import { SectionCard } from "@/shared/components/section-card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Switch } from "@/shared/components/ui/switch";
import {
  addMemberByEmailAction,
  deactivateMemberAction,
  listCompanyMembersAction,
  updateMemberGrantAction,
  updateMemberRoleAction,
} from "../actions/members.actions";
import type { MemberRowDTO } from "../services/members.service";
import { PermissionMatrixPanel } from "./permission-matrix-panel";

export function MembersAdminPanel({ actorIsAdmin }: { actorIsAdmin: boolean }) {
  const [pending, start] = useTransition();
  const [query, setQuery] = useState("");
  const [rows, setRows] = useState<MemberRowDTO[]>([]);
  const [email, setEmail] = useState("");
  const [newRole, setNewRole] = useState<Role>("EMPLOYEE");

  const load = useCallback(() => {
    void listCompanyMembersAction().then((result) => {
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setRows(result.data);
    });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = rows.filter((row) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      row.email.toLowerCase().includes(q) ||
      (row.name?.toLowerCase().includes(q) ?? false)
    );
  });

  function addMember() {
    start(async () => {
      const result = await addMemberByEmailAction({ email, role: newRole });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
      setEmail("");
      load();
    });
  }

  return (
    <div className="space-y-4">
      <SectionCard title="Usuários da clínica" description="Memberships ativos nesta empresa">
        <div className="flex flex-wrap gap-2">
          <Input
            placeholder="Buscar por nome ou e-mail"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="max-w-sm"
          />
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="p-2">Usuário</th>
                <th className="p-2">Cargo</th>
                <th className="p-2">Líder autorizado</th>
                <th className="p-2">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.membershipId} className="border-b border-border/60">
                  <td className="p-2">
                    <p className="font-medium">{row.name ?? row.email}</p>
                    <p className="text-xs text-muted-foreground">{row.email}</p>
                  </td>
                  <td className="p-2">
                    <Select
                      value={row.role}
                      onValueChange={(role) => {
                        start(async () => {
                          const result = await updateMemberRoleAction({
                            membershipId: row.membershipId,
                            role: role as Role,
                          });
                          if (!result.success) toast.error(result.error);
                          else {
                            toast.success(result.message);
                            load();
                          }
                        });
                      }}
                    >
                      <SelectTrigger className="h-9 w-[140px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ADMIN">Administrador</SelectItem>
                        <SelectItem value="MANAGER">Gerente</SelectItem>
                        <SelectItem value="EMPLOYEE">Colaborador</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="p-2">
                    {row.role === "ADMIN" ? (
                      <span className="text-xs text-muted-foreground">N/A</span>
                    ) : (
                      <Switch
                        checked={row.canManageAccess}
                        disabled={!actorIsAdmin || pending}
                        onCheckedChange={(checked) => {
                          start(async () => {
                            const result = await updateMemberGrantAction({
                              membershipId: row.membershipId,
                              canManageAccess: checked,
                            });
                            if (!result.success) toast.error(result.error);
                            else {
                              toast.success(result.message);
                              load();
                            }
                          });
                        }}
                      />
                    )}
                  </td>
                  <td className="p-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={pending}
                      onClick={() => {
                        if (!confirm("Desativar o acesso deste usuário à clínica?")) return;
                        start(async () => {
                          const result = await deactivateMemberAction({
                            membershipId: row.membershipId,
                          });
                          if (!result.success) toast.error(result.error);
                          else {
                            toast.success(result.message);
                            load();
                          }
                        });
                      }}
                    >
                      Desativar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard
        title="Vincular usuário existente"
        description="Convite por e-mail ainda não disponível — o usuário precisa já existir no Nivora"
      >
        <div className="grid gap-3 md:grid-cols-3">
          <div className="md:col-span-2">
            <Label htmlFor="member-email">E-mail</Label>
            <Input id="member-email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <Label>Cargo inicial</Label>
            <Select value={newRole} onValueChange={(v) => setNewRole(v as Role)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {actorIsAdmin ? <SelectItem value="ADMIN">Administrador</SelectItem> : null}
                <SelectItem value="MANAGER">Gerente</SelectItem>
                <SelectItem value="EMPLOYEE">Colaborador</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button type="button" className="mt-3" disabled={pending} onClick={addMember}>
          Vincular usuário
        </Button>
      </SectionCard>

      <PermissionMatrixPanel />
    </div>
  );
}
