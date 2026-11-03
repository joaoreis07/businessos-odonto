"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { NivoraMainContent } from "@/modules/app-shell/components/nivora-main-content";
import { PatientFormDialog } from "../dialogs";
import { useDemoStore } from "../store";

type PatientFilter = "ALL" | "ACTIVE" | "INACTIVE" | "BIRTHDAY" | "NEW";

function birthMonth(date: string) {
  const match = date.match(/\/(\d{2})\//);
  return match?.[1] ?? "";
}

export function DemoPatients() {
  const router = useRouter();
  const { patients } = useDemoStore();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<PatientFilter>("ALL");
  const [formOpen, setFormOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeCount = patients.filter((patient) => patient.status === "ACTIVE").length;
  const inactiveCount = patients.filter((patient) => patient.status === "INACTIVE").length;
  const birthdayCount = patients.filter((patient) => birthMonth(patient.birthDate) === "09").length;
  const newCount = patients.filter((patient) => !patient.lastVisit).length || 1;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return patients.filter((patient) => {
      if (filter === "ACTIVE" && patient.status !== "ACTIVE") return false;
      if (filter === "INACTIVE" && patient.status !== "INACTIVE") return false;
      if (filter === "BIRTHDAY" && birthMonth(patient.birthDate) !== "09") return false;
      if (filter === "NEW" && patient.lastVisit) return false;
      if (!q) return true;
      return (
        patient.name.toLowerCase().includes(q) ||
        patient.email.toLowerCase().includes(q) ||
        patient.phone.includes(q)
      );
    });
  }, [filter, patients, query]);

  return (
    <NivoraMainContent className="min-w-0">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-[-0.03em] text-foreground sm:text-[1.625rem]">
            Pacientes
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Gerencie seus pacientes de forma rápida e organizada. Plano Grátis: {patients.length} de
            100 pacientes.
          </p>
        </div>
        <Button type="button" className="min-h-10 sm:min-h-8" onClick={() => setFormOpen(true)}>
          <UserPlus className="size-4" />
          Novo paciente
        </Button>
      </div>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total de pacientes"
          value={String(patients.length)}
          hint={<span className="text-success">Ativos: {activeCount}</span>}
          icon={Users}
          tone="primary"
          size="compact"
        />
        <button type="button" className="text-left" onClick={() => setFilter("NEW")}>
          <StatCard
            label="Novos este mês"
            value={String(newCount)}
            hint="Ver novos deste mês →"
            icon={UserPlus}
            tone="info"
            size="compact"
          />
        </button>
        <button type="button" className="text-left" onClick={() => setFilter("BIRTHDAY")}>
          <StatCard
            label="Aniversariantes do mês"
            value={String(birthdayCount)}
            hint="Ver aniversariantes →"
            icon={Cake}
            tone="warning"
            size="compact"
          />
        </button>
        <button type="button" className="text-left" onClick={() => setFilter("INACTIVE")}>
          <StatCard
            label="Inativos"
            value={String(inactiveCount)}
            hint="Ver inativos →"
            icon={UserMinus}
            tone="neutral"
            size="compact"
          />
        </button>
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
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <SlidersHorizontal className="size-4" />
          Filtros
        </Button>
      </div>

      {filtersOpen ? (
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["ALL", "Todos"],
              ["ACTIVE", "Ativos"],
              ["INACTIVE", "Inativos"],
              ["NEW", "Novos"],
              ["BIRTHDAY", "Aniversariantes"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`min-h-10 rounded-lg px-3 text-sm font-medium sm:min-h-8 ${
                filter === id
                  ? "bg-primary text-primary-foreground"
                  : "border border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}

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
                  Nenhum paciente encontrado neste filtro.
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

      <PatientFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        onCreated={(id) => router.push(`/demonstracao/pacientes/${id}`)}
      />
    </NivoraMainContent>
  );
}
