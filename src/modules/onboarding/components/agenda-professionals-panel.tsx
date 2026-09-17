"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { SectionCard } from "@/shared/components/section-card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
  createAgendaProfessionalAction,
  listAgendaProfessionalsAction,
} from "../actions/onboarding.actions";
import type { AgendaProfessionalDTO } from "../onboarding.types";

export function AgendaProfessionalsPanel({ canManage }: { canManage: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<AgendaProfessionalDTO[]>([]);
  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("");

  useEffect(() => {
    void listAgendaProfessionalsAction().then((result) => {
      if (result.success) setItems(result.data);
      else toast.error(result.error);
      setLoading(false);
    });
  }, []);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!canManage) return;
    startTransition(async () => {
      const result = await createAgendaProfessionalAction({
        name,
        specialty: specialty.trim() || undefined,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setItems((current) => [...current, result.data]);
      setName("");
      setSpecialty("");
      toast.success(result.message);
      router.refresh();
    });
  }

  return (
    <SectionCard title="Profissionais da agenda" description="Necessários para marcar consultas">
      <p className="text-sm leading-6 text-muted-foreground">
        A agenda organiza horários por profissional. Cadastre pelo menos um para criar a primeira
        consulta. Consultórios e cadeiras continuam opcionais.
      </p>

      {loading ? (
        <p className="mt-4 text-sm text-muted-foreground">Carregando...</p>
      ) : items.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Nenhum profissional cadastrado ainda.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5"
            >
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ background: item.color }}
                aria-hidden
              />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-foreground">{item.name}</span>
                {item.specialty ? (
                  <span className="block truncate text-xs text-muted-foreground">{item.specialty}</span>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      )}

      {canManage ? (
        <form className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)_auto]" onSubmit={submit}>
          <div className="space-y-1.5">
            <Label htmlFor="settings-pro-name">Nome</Label>
            <Input
              id="settings-pro-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Dra. Marina Souza"
              required
              minLength={2}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="settings-pro-specialty">Especialidade</Label>
            <Input
              id="settings-pro-specialty"
              value={specialty}
              onChange={(event) => setSpecialty(event.target.value)}
              placeholder="Opcional"
            />
          </div>
          <div className="flex items-end">
            <Button type="submit" disabled={pending} className="w-full sm:w-auto">
              {pending ? "Salvando..." : "Adicionar"}
            </Button>
          </div>
        </form>
      ) : null}
    </SectionCard>
  );
}
