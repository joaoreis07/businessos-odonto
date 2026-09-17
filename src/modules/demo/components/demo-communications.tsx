"use client";

import { useMemo, useState } from "react";
import { Mail, MessageCircle, Phone, Search, Users } from "lucide-react";
import { PatientAvatar } from "@/modules/patients/components/patient-avatar";
import { PageHeader } from "@/shared/components/page-header";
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
import { ContactDialog } from "../dialogs";
import { useDemoStore } from "../store";

export function DemoCommunications() {
  const { patients } = useDemoStore();
  const [query, setQuery] = useState("");
  const [contact, setContact] = useState<{ id: string; channel: "whatsapp" | "phone" | "email" } | null>(null);
  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (patient) =>
        patient.name.toLowerCase().includes(q) ||
        patient.email.toLowerCase().includes(q) ||
        patient.phone.includes(q),
    );
  }, [patients, query]);
  const selected = patients.find((patient) => patient.id === contact?.id);

  return (
    <div className="min-w-0 space-y-4">
      <PageHeader
        title="Comunicações"
        description="Encontre rapidamente o contato dos seus pacientes."
      />

      <section className="grid grid-cols-1 gap-3 min-[390px]:grid-cols-2 lg:grid-cols-4">
        <StatCard
          size="compact"
          label="WhatsApp"
          value={String(items.length)}
          hint="Contatos via WhatsApp"
          icon={MessageCircle}
          tone="success"
        />
        <StatCard
          size="compact"
          label="Ligações"
          value={String(items.length)}
          hint="Números para ligação"
          icon={Phone}
          tone="primary"
        />
        <StatCard
          size="compact"
          label="E-mails"
          value={String(items.length)}
          hint="Contatos por e-mail"
          icon={Mail}
          tone="info"
        />
        <StatCard
          size="compact"
          label="Total de contatos"
          value={String(items.length)}
          hint="Pacientes nesta busca"
          icon={Users}
          tone="neutral"
        />
      </section>

      <div className="relative min-w-0">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar paciente"
          className="h-10 pl-8"
          aria-label="Buscar paciente"
        />
      </div>

      <div className="surface-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Paciente</TableHead>
              <TableHead className="hidden sm:table-cell">Telefone</TableHead>
              <TableHead className="hidden md:table-cell">E-mail</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((patient) => (
              <TableRow key={patient.id}>
                <TableCell>
                  <span className="flex min-w-0 items-center gap-2.5">
                    <PatientAvatar name={patient.name} />
                    <span className="truncate font-medium">{patient.name}</span>
                  </span>
                </TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">{patient.phone}</TableCell>
                <TableCell className="hidden text-muted-foreground md:table-cell">{patient.email}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="min-h-10 sm:min-h-8"
                      onClick={() => setContact({ id: patient.id, channel: "whatsapp" })}
                    >
                      <MessageCircle className="size-3.5" />
                      WhatsApp
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="min-h-10 sm:min-h-8"
                      onClick={() => setContact({ id: patient.id, channel: "phone" })}
                    >
                      <Phone className="size-3.5" />
                      Ligar
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="min-h-10 sm:min-h-8"
                      onClick={() => setContact({ id: patient.id, channel: "email" })}
                    >
                      <Mail className="size-3.5" />
                      E-mail
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ContactDialog
        open={contact !== null}
        onOpenChange={(open) => {
          if (!open) setContact(null);
        }}
        patient={selected}
        channel={contact?.channel ?? "whatsapp"}
      />
    </div>
  );
}
