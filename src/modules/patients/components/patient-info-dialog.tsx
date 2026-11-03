"use client";

import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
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
import { Textarea } from "@/shared/components/ui/textarea";
import { updatePatientAction } from "../actions/patient.actions";
import type { PatientClientDTO } from "../dto/patient.dto";
import { MARITAL_LABELS, formatCpf, formatPhone } from "../utils/patient.utils";
import { PatientSegmented } from "./patient-chart-ui";

type TabKey = "cadastro" | "contato" | "complemento";

const TABS: { value: TabKey; label: string }[] = [
  { value: "cadastro", label: "Dados cadastrais" },
  { value: "contato", label: "Contato" },
  { value: "complemento", label: "Dados complementares" },
];

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-bold text-foreground">{label}</Label>
      {children}
    </div>
  );
}

export function PatientInfoDialog({
  patient,
  open,
  onOpenChange,
  canManage,
  onSaved,
}: {
  patient: PatientClientDTO;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canManage: boolean;
  onSaved: (patient: PatientClientDTO) => void;
}) {
  const [tab, setTab] = useState<TabKey>("cadastro");
  const [pending, start] = useTransition();
  const [form, setForm] = useState({
    fullName: patient.fullName,
    preferredName: patient.preferredName ?? "",
    birthDate: patient.birthDate?.slice(0, 10) ?? "",
    gender: patient.gender,
    cpf: patient.cpf ? formatCpf(patient.cpf) : "",
    rg: patient.rg ?? "",
    maritalStatus: patient.maritalStatus ?? "",
    email: patient.email ?? "",
    phone: patient.phone ? formatPhone(patient.phone) : "",
    whatsapp: patient.whatsapp ? formatPhone(patient.whatsapp) : "",
    insurance: patient.insurance ?? "",
    insuranceNumber: patient.insuranceNumber ?? "",
    observations: patient.observations ?? "",
    profession: patient.profession ?? "",
    address: patient.address ?? "",
    number: patient.number ?? "",
    district: patient.district ?? "",
    city: patient.city ?? "",
    state: patient.state ?? "",
    zipCode: patient.zipCode ?? "",
  });

  useEffect(() => {
    if (!open) return;
    setTab("cadastro");
    setForm({
      fullName: patient.fullName,
      preferredName: patient.preferredName ?? "",
      birthDate: patient.birthDate?.slice(0, 10) ?? "",
      gender: patient.gender,
      cpf: patient.cpf ? formatCpf(patient.cpf) : "",
      rg: patient.rg ?? "",
      maritalStatus: patient.maritalStatus ?? "",
      email: patient.email ?? "",
      phone: patient.phone ? formatPhone(patient.phone) : "",
      whatsapp: patient.whatsapp ? formatPhone(patient.whatsapp) : "",
      insurance: patient.insurance ?? "",
      insuranceNumber: patient.insuranceNumber ?? "",
      observations: patient.observations ?? "",
      profession: patient.profession ?? "",
      address: patient.address ?? "",
      number: patient.number ?? "",
      district: patient.district ?? "",
      city: patient.city ?? "",
      state: patient.state ?? "",
      zipCode: patient.zipCode ?? "",
    });
  }, [open, patient]);

  function save() {
    if (!canManage) return;
    start(async () => {
      const result = await updatePatientAction({
        id: patient.id,
        fullName: form.fullName,
        preferredName: form.preferredName || null,
        birthDate: form.birthDate || null,
        gender: form.gender,
        cpf: form.cpf.replace(/\D/g, "") || null,
        rg: form.rg || null,
        maritalStatus: form.maritalStatus || null,
        email: form.email || null,
        phone: form.phone.replace(/\D/g, "") || null,
        whatsapp: form.whatsapp.replace(/\D/g, "") || null,
        insurance: form.insurance || null,
        insuranceNumber: form.insuranceNumber || null,
        observations: form.observations || null,
        profession: form.profession || null,
        address: form.address || null,
        number: form.number || null,
        district: form.district || null,
        city: form.city || null,
        state: form.state || null,
        zipCode: form.zipCode.replace(/\D/g, "") || null,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Informações salvas");
      onSaved(result.data);
      onOpenChange(false);
    });
  }

  const readOnly = !canManage;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] max-w-[850px] overflow-y-auto p-0 sm:rounded-[12px]">
        <DialogHeader className="border-b border-border px-6 py-5 text-left">
          <DialogTitle className="text-2xl font-bold tracking-[-0.03em]">
            Informações do paciente
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 pt-4">
          <PatientSegmented options={TABS} value={tab} onChange={(v) => setTab(v as TabKey)} />

          {tab === "cadastro" ? (
            <div className="grid gap-4 pb-4 sm:grid-cols-2">
              <Field label="Nome">
                <Input
                  value={form.fullName}
                  disabled={readOnly}
                  className="h-[45px] rounded-md"
                  onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                />
              </Field>
              <Field label="Apelido">
                <Input
                  value={form.preferredName}
                  disabled={readOnly}
                  className="h-[45px] rounded-md"
                  onChange={(e) => setForm((p) => ({ ...p, preferredName: e.target.value }))}
                />
              </Field>
              <Field label="Nascimento">
                <Input
                  type="date"
                  value={form.birthDate}
                  disabled={readOnly}
                  className="h-[45px] rounded-md"
                  onChange={(e) => setForm((p) => ({ ...p, birthDate: e.target.value }))}
                />
              </Field>
              <Field label="Gênero">
                <Select
                  value={form.gender}
                  disabled={readOnly}
                  onValueChange={(v) =>
                    setForm((p) => ({ ...p, gender: v as PatientClientDTO["gender"] }))
                  }
                >
                  <SelectTrigger className="h-[45px] rounded-md">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MALE">Masc.</SelectItem>
                    <SelectItem value="FEMALE">Fem.</SelectItem>
                    <SelectItem value="OTHER">Outro</SelectItem>
                    <SelectItem value="UNSPECIFIED">Não informado</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="CPF">
                <Input
                  value={form.cpf}
                  disabled={readOnly}
                  className="h-[45px] rounded-md"
                  onChange={(e) => setForm((p) => ({ ...p, cpf: formatCpf(e.target.value) }))}
                />
              </Field>
              <Field label="RG">
                <Input
                  value={form.rg}
                  disabled={readOnly}
                  className="h-[45px] rounded-md"
                  onChange={(e) => setForm((p) => ({ ...p, rg: e.target.value }))}
                />
              </Field>
              <Field label="Estado Civil">
                <Select
                  value={form.maritalStatus || "none"}
                  disabled={readOnly}
                  onValueChange={(v) =>
                    setForm((p) => ({
                      ...p,
                      maritalStatus: v === "none" ? "" : v,
                    }))
                  }
                >
                  <SelectTrigger className="h-[45px] rounded-md">
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Selecione...</SelectItem>
                    {Object.entries(MARITAL_LABELS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Escolaridade">
                <Select disabled value="none">
                  <SelectTrigger className="h-[45px] rounded-md">
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Selecione...</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Como conheceu?">
                <Select disabled value="none">
                  <SelectTrigger className="h-[45px] rounded-md">
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Selecione...</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <div className="sm:col-span-2">
                <Field label="Observações">
                  <Textarea
                    value={form.observations}
                    disabled={readOnly}
                    placeholder="Digite ou fale suas anotações"
                    className="min-h-[100px] rounded-md"
                    onChange={(e) => setForm((p) => ({ ...p, observations: e.target.value }))}
                  />
                </Field>
              </div>
            </div>
          ) : null}

          {tab === "contato" ? (
            <div className="grid gap-4 pb-4 sm:grid-cols-2">
              <Field label="E-mail">
                <Input
                  type="email"
                  value={form.email}
                  disabled={readOnly}
                  className="h-[45px] rounded-md"
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                />
              </Field>
              <Field label="Telefone">
                <Input
                  value={form.phone}
                  disabled={readOnly}
                  className="h-[45px] rounded-md"
                  onChange={(e) => setForm((p) => ({ ...p, phone: formatPhone(e.target.value) }))}
                />
              </Field>
              <Field label="WhatsApp">
                <Input
                  value={form.whatsapp}
                  disabled={readOnly}
                  className="h-[45px] rounded-md"
                  onChange={(e) => setForm((p) => ({ ...p, whatsapp: formatPhone(e.target.value) }))}
                />
              </Field>
            </div>
          ) : null}

          {tab === "complemento" ? (
            <div className="grid gap-4 pb-4 sm:grid-cols-2">
              <Field label="Plano">
                <Input
                  value={form.insurance}
                  disabled={readOnly}
                  className="h-[45px] rounded-md"
                  onChange={(e) => setForm((p) => ({ ...p, insurance: e.target.value }))}
                />
              </Field>
              <Field label="Nº Plano">
                <Input
                  value={form.insuranceNumber}
                  disabled={readOnly}
                  className="h-[45px] rounded-md"
                  onChange={(e) => setForm((p) => ({ ...p, insuranceNumber: e.target.value }))}
                />
              </Field>
              <Field label="Profissão">
                <Input
                  value={form.profession}
                  disabled={readOnly}
                  className="h-[45px] rounded-md"
                  onChange={(e) => setForm((p) => ({ ...p, profession: e.target.value }))}
                />
              </Field>
            </div>
          ) : null}
        </div>

        <DialogFooter className="gap-2 border-t border-border px-6 py-4 sm:justify-end">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="button" disabled={readOnly || pending} onClick={save}>
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
