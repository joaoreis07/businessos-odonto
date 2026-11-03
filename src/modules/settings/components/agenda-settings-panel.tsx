"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { SectionCard } from "@/shared/components/section-card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { updateAgendaSettingsAction } from "../actions/settings.actions";

const DAY_LABELS = [
  { value: 1, label: "Seg" },
  { value: 2, label: "Ter" },
  { value: 3, label: "Qua" },
  { value: 4, label: "Qui" },
  { value: 5, label: "Sex" },
  { value: 6, label: "Sáb" },
  { value: 7, label: "Dom" },
];

export function AgendaSettingsPanel({
  canManage,
  initial,
}: {
  canManage: boolean;
  initial: { agendaStartHour: number; agendaEndHour: number; workingDays: number[] };
}) {
  const [pending, start] = useTransition();
  const [startHour, setStartHour] = useState(String(initial.agendaStartHour));
  const [endHour, setEndHour] = useState(String(initial.agendaEndHour));
  const [days, setDays] = useState<number[]>(initial.workingDays);

  function toggleDay(value: number) {
    setDays((current) =>
      current.includes(value) ? current.filter((d) => d !== value) : [...current, value].sort(),
    );
  }

  function save() {
    start(async () => {
      const result = await updateAgendaSettingsAction({
        agendaStartHour: Number.parseInt(startHour, 10),
        agendaEndHour: Number.parseInt(endHour, 10),
        workingDays: days,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
    });
  }

  return (
    <SectionCard title="Expediente da clínica" description="Validado ao criar e editar agendamentos">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="start-hour">Abertura (hora)</Label>
          <Input
            id="start-hour"
            type="number"
            min={0}
            max={23}
            disabled={!canManage}
            value={startHour}
            onChange={(e) => setStartHour(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="end-hour">Fechamento (hora)</Label>
          <Input
            id="end-hour"
            type="number"
            min={1}
            max={24}
            disabled={!canManage}
            value={endHour}
            onChange={(e) => setEndHour(e.target.value)}
          />
        </div>
      </div>
      <p className="mt-4 text-sm font-medium text-foreground">Dias de funcionamento</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {DAY_LABELS.map((day) => {
          const active = days.includes(day.value);
          return (
            <button
              key={day.value}
              type="button"
              disabled={!canManage}
              onClick={() => toggleDay(day.value)}
              className={`min-h-9 rounded-lg border px-3 text-sm ${
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground"
              }`}
            >
              {day.label}
            </button>
          );
        })}
      </div>
      {canManage ? (
        <Button type="button" className="mt-4" disabled={pending} onClick={save}>
          Salvar agenda
        </Button>
      ) : null}
    </SectionCard>
  );
}
