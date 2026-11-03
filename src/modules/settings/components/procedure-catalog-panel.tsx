"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { SectionCard } from "@/shared/components/section-card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { listProcedureCatalogSettingsAction, upsertProcedureCatalogAction } from "../actions/settings.actions";
import type { ProcedureCatalogRow } from "../services/procedure-catalog-settings.service";

export function ProcedureCatalogPanel({ canManage }: { canManage: boolean }) {
  const [pending, start] = useTransition();
  const [rows, setRows] = useState<ProcedureCatalogRow[]>([]);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("0");

  const load = useCallback(() => {
    void listProcedureCatalogSettingsAction().then((result) => {
      if (result.success) setRows(result.data);
      else toast.error(result.error);
    });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function createItem() {
    start(async () => {
      const result = await upsertProcedureCatalogAction({
        code,
        name,
        category: category || null,
        defaultPrice: Number(price),
        active: true,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
      setCode("");
      setName("");
      setCategory("");
      setPrice("0");
      load();
    });
  }

  return (
    <div className="space-y-4">
      <SectionCard title="Catálogo de procedimentos" description="ProcedureCatalog da clínica">
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum procedimento cadastrado.</p>
        ) : (
          <ul className="max-h-64 space-y-1 overflow-y-auto text-sm">
            {rows.map((row) => (
              <li key={row.id} className="flex justify-between gap-2 border-b border-border/60 py-1">
                <span>
                  <span className="font-medium">{row.name}</span>{" "}
                  <span className="text-muted-foreground">({row.code})</span>
                </span>
                <span className="text-muted-foreground">
                  {row.active ? "Ativo" : "Inativo"} · R$ {row.defaultPrice}
                </span>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {canManage ? (
        <SectionCard title="Novo procedimento" description="Não altera registros clínicos já concluídos">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Código</Label>
              <Input value={code} onChange={(e) => setCode(e.target.value)} />
            </div>
            <div>
              <Label>Nome</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <Label>Categoria</Label>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
            <div>
              <Label>Valor padrão (R$)</Label>
              <Input type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
            </div>
          </div>
          <Button type="button" className="mt-3" disabled={pending} onClick={createItem}>
            Cadastrar
          </Button>
        </SectionCard>
      ) : null}
    </div>
  );
}
