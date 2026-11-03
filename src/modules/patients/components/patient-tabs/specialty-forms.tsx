"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { EmptyState } from "@/ui";
import type { PatientClientDTO } from "../../dto/patient.dto";

/** Fichas de especialidades — sem modelo Prisma dedicado; UI mínima alinhada à tela 19/20. */
export function PatientSpecialtyFormsTab({
  canManage,
}: {
  patient: PatientClientDTO;
  canManage: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [model, setModel] = useState("");

  return (
    <div className="mx-auto flex min-w-0 max-w-[1600px] gap-4">
      <aside className="w-full max-w-[260px] shrink-0 rounded-[14px] border border-[var(--card-border-warm)] bg-white p-4">
        <p className="text-sm font-bold text-foreground">Todas as Fichas</p>
        <p className="mt-1 text-sm text-muted-foreground">0</p>
      </aside>
      <div className="min-w-0 flex-1 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold tracking-[-0.03em] text-foreground">Fichas de Especialidades</h2>
          <Button
            type="button"
            className="gap-2 font-bold"
            disabled={!canManage}
            onClick={() => setOpen(true)}
          >
            <Plus className="size-4" aria-hidden />
            Nova Ficha
          </Button>
        </div>
        <EmptyState illustration="dados" title="Nenhuma ficha cadastrada" />
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Nova ficha</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Modelo</Label>
              <Select value={model} onValueChange={setModel}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="blank">Modelo em branco</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="specialty-desc">Descrição</Label>
              <Input
                id="specialty-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="button" disabled title="Persistência de fichas de especialidade ainda não disponível">
              Criar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
