"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Cake, Search, SlidersHorizontal, UserMinus, UserPlus, Users } from "lucide-react";
import { PatientAvatar } from "@/modules/patients/components/patient-avatar";
import { PatientStatusBadge } from "@/modules/patients/components/patient-status-badge";
import { StatCard } from "@/shared/components/stat-card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { notifyDemoBlocked } from "../blocked";
import { DEMO_KPIS, DEMO_PATIENTS } from "../data";

export function DemoPatients() {
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DEMO_PATIENTS;
    return DEMO_PATIENTS.filter(
      (patient) =>
        patient.name.toLowerCase().includes(q) ||
        patient.email.toLowerCase().includes(q) ||
        patient.phone.includes(q),
    );
  }, [query]);

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <h2 className="text-[22px] font-semibold tracking-[-0.035em] text-foreground sm:text-[26px]">
            Pacientes
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Gerencie seus pacientes de forma rápida e organizada. Plano Grátis: {DEMO_PATIENTS.length} de
            100 pacientes.
          </p>
        </div>
        <Button type="button" className="min-h-10 sm:min-h-8" onClick={() => notifyDemoBlocked("Novo paciente")}>
          <UserPlus className="size-4" />
          Novo paciente
        </Button>
      </div>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total de pacientes"
          value={String(DEMO_KPIS.patients)}
          hint={<span className="text-success">Ativos: {DEMO_PATIENTS.filter((p) => p.status === "ACTIVE").length}</span>}
          icon={Users}
          tone="primary"
          size="compact"
        />
        <StatCard
          label="Novos este mês"
          value={String(DEMO_KPIS.patientsThisMonth)}
          hint="Ver novos deste mês →"
          icon={UserPlus}
          tone="info"
          size="compact"
        />
        <StatCard
          label="Aniversariantes do mês"
          value={String(DEMO_KPIS.birthdaysThisMonth)}
          hint="Ver aniversariantes →"
          icon={Cake}
          tone="warning"
          size="compact"
        />
        <StatCard
          label="Inativos"
          value={String(DEMO_KPIS.patientsInactive)}
          hint="Ver inativos →"
          icon={UserMinus}
          tone="neutral"
          size="compact"
        />
      </section>

      <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por nome, CPF ou telefone"
            className="h-10 pl-8"
            aria-label="Buscar por nome, CPF ou telefone"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          className="min-h-10 sm:min-h-8"
          onClick={() => notifyDemoBlocked("Filtros")}
        >
          <SlidersHorizontal className="size-4" />
          Filtros
        </Button>
      </div>

      <div className="surface-card min-w-0 overflow-x-auto overscroll-x-contain [scrollbar-width:thin]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Paciente</TableHead>
              <TableHead className="hidden md:table-cell">Nascimento</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead className="hidden sm:table-cell">Última consulta</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-sm text-muted-foreground">
                  Nenhum paciente demonstrativo encontrado.
                </TableCell>
              </TableRow>
            ) : null}
            {rows.map((patient) => (
              <TableRow key={patient.id}>
                <TableCell>
                  <Link
                    href={`/demonstracao/pacientes/${patient.id}`}
                    className="flex min-w-0 items-center gap-2.5 text-foreground hover:text-primary"
                  >
                    <PatientAvatar name={patient.name} />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{patient.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{patient.email}</span>
                    </span>
                  </Link>
                </TableCell>
                <TableCell className="hidden text-muted-foreground md:table-cell">{patient.birthDate}</TableCell>
                <TableCell className="text-muted-foreground">{patient.phone}</TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">
                  {patient.lastVisit ?? "—"}
                </TableCell>
                <TableCell>
                  <PatientStatusBadge isActive={patient.status === "ACTIVE"} status={patient.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
