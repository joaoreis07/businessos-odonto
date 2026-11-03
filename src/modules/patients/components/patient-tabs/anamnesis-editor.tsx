"use client";

import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import type { AnamnesisDTO } from "@/modules/clinical-records/dto/clinical-record.dto";

export const ANAMNESIS_GROUPS: {
  title: string;
  fields: [keyof AnamnesisDTO, string, "short" | "long"][];
}[] = [
  {
    title: "Saúde",
    fields: [
      ["allergies", "Alergias", "short"],
      ["medications", "Medicamentos em uso", "short"],
      ["diseases", "Doenças / condições", "short"],
      ["surgeries", "Cirurgias anteriores", "short"],
      ["medicalHistory", "Histórico médico", "long"],
      ["dentalHistory", "Histórico odontológico", "long"],
    ],
  },
  {
    title: "Hábitos",
    fields: [
      ["smoking", "Tabagismo", "short"],
      ["alcoholUse", "Consumo de álcool", "short"],
      ["oralHygiene", "Higiene oral", "short"],
      ["parafunctionalHabits", "Hábitos parafuncionais", "short"],
      ["otherHabits", "Outros hábitos", "short"],
    ],
  },
  {
    title: "Observações",
    fields: [["observations", "Observações gerais", "long"]],
  },
];

export function AnamnesisEditor({
  form,
  canManage,
  onChange,
}: {
  form: Partial<AnamnesisDTO>;
  canManage: boolean;
  onChange: (key: keyof AnamnesisDTO, value: string) => void;
}) {
  return (
    <>
      {ANAMNESIS_GROUPS.map((group) => {
        const shortFields = group.fields.filter((field) => field[2] === "short");
        const longFields = group.fields.filter((field) => field[2] === "long");
        return (
          <div key={group.title} className="mb-4 last:mb-0">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              {group.title}
            </p>
            {shortFields.length > 0 ? (
              <div className="grid min-w-0 gap-2.5 md:grid-cols-2">
                {shortFields.map(([key, label]) => (
                  <Field
                    key={key}
                    id={`anam-${key}`}
                    label={label}
                    rows={2}
                    disabled={!canManage}
                    value={(form[key] as string | undefined) ?? ""}
                    onChange={(value) => onChange(key, value)}
                  />
                ))}
              </div>
            ) : null}
            {longFields.length > 0 ? (
              <div className={`${shortFields.length ? "mt-2.5" : ""} space-y-2.5`}>
                {longFields.map(([key, label]) => (
                  <Field
                    key={key}
                    id={`anam-${key}`}
                    label={label}
                    rows={4}
                    long
                    disabled={!canManage}
                    value={(form[key] as string | undefined) ?? ""}
                    onChange={(value) => onChange(key, value)}
                  />
                ))}
              </div>
            ) : null}
          </div>
        );
      })}
    </>
  );
}

function Field({
  id,
  label,
  value,
  rows,
  long = false,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  rows: number;
  long?: boolean;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="min-w-0 space-y-1">
      <Label htmlFor={id} className="text-xs">
        {label}
      </Label>
      <Textarea
        id={id}
        rows={rows}
        disabled={disabled}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={long ? "min-h-24 w-full" : "w-full"}
      />
    </div>
  );
}
