"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { SectionCard } from "@/shared/components/section-card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Switch } from "@/shared/components/ui/switch";
import {
  updateClinicPreferencesAction,
  updateOperationalSettingsAction,
} from "../actions/settings.actions";

export function GeneralSettingsPanel({
  canManage,
  prefs,
  patientRecallDays,
}: {
  canManage: boolean;
  prefs: {
    language: string;
    timezone: string;
    dateFormat: string;
    currency: string;
    notifications: boolean;
  };
  patientRecallDays: number;
}) {
  const [pending, start] = useTransition();
  const [state, setState] = useState(prefs);
  const [recall, setRecall] = useState(String(patientRecallDays));

  function savePrefs() {
    start(async () => {
      const result = await updateClinicPreferencesAction(state);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
    });
  }

  function saveRecall() {
    start(async () => {
      const value = Number.parseInt(recall, 10);
      const result = await updateOperationalSettingsAction({ patientRecallDays: value });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
    });
  }

  return (
    <div className="space-y-4">
      <SectionCard title="Preferências gerais" description="Idioma, fuso e exibição">
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <Label htmlFor="language">Idioma</Label>
            <Input
              id="language"
              value={state.language}
              disabled={!canManage}
              onChange={(e) => setState((s) => ({ ...s, language: e.target.value }))}
            />
          </div>
          <div>
            <Label htmlFor="timezone">Fuso horário</Label>
            <Input
              id="timezone"
              value={state.timezone}
              disabled={!canManage}
              onChange={(e) => setState((s) => ({ ...s, timezone: e.target.value }))}
            />
          </div>
          <div>
            <Label htmlFor="dateFormat">Formato de data</Label>
            <Input
              id="dateFormat"
              value={state.dateFormat}
              disabled={!canManage}
              onChange={(e) => setState((s) => ({ ...s, dateFormat: e.target.value }))}
            />
          </div>
          <div>
            <Label htmlFor="currency">Moeda</Label>
            <Input
              id="currency"
              value={state.currency}
              disabled={!canManage}
              onChange={(e) => setState((s) => ({ ...s, currency: e.target.value }))}
            />
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2">
          <Switch
            checked={state.notifications}
            disabled={!canManage}
            onCheckedChange={(notifications) => setState((s) => ({ ...s, notifications }))}
          />
          <span className="text-sm text-muted-foreground">Notificações do sistema</span>
        </div>
        {canManage ? (
          <Button type="button" className="mt-4" disabled={pending} onClick={savePrefs}>
            Salvar preferências
          </Button>
        ) : null}
      </SectionCard>

      <SectionCard
        title="Central de Inteligência"
        description="Intervalo operacional para alertas de retorno (não é recomendação clínica)"
      >
        <Label htmlFor="recall">Dias sem retorno (patientRecallDays)</Label>
        <Input
          id="recall"
          type="number"
          min={30}
          max={730}
          className="mt-1 max-w-[200px]"
          value={recall}
          disabled={!canManage}
          onChange={(e) => setRecall(e.target.value)}
        />
        {canManage ? (
          <Button type="button" className="mt-4" disabled={pending} onClick={saveRecall}>
            Salvar intervalo
          </Button>
        ) : null}
      </SectionCard>
    </div>
  );
}
