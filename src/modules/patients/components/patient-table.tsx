"use client";

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { useMemo } from "react";
import { EmptyState } from "@/shared/components/empty-state";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import type { PatientClientDTO } from "../dto/patient.dto";
import { ChevronLeft, ChevronRight, Eye, FileText, MoreHorizontal, Pencil, Users } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { formatCpf, formatPhone } from "../utils/patient.utils";
import { PatientAvatar } from "./patient-avatar";
import { PatientStatusBadge } from "./patient-status-badge";

function pageNumbers(page: number, totalPages: number): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  const items = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...items].filter((value) => value >= 1 && value <= totalPages).sort((a, b) => a - b);
  const result: Array<number | "ellipsis"> = [];
  for (const value of sorted) {
    const previous = result[result.length - 1];
    if (typeof previous === "number" && value - previous > 1) result.push("ellipsis");
    result.push(value);
  }
  return result;
}

function formatNextAppointment(patient: PatientClientDTO) {
  if (!patient.nextAppointmentAt) return "—";
  const date = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(patient.nextAppointmentAt));
  return patient.nextAppointmentLabel ? `${date} · ${patient.nextAppointmentLabel}` : date;
}

export function PatientTable({
  items,
  selectedId,
  onSelect,
  onOpenChart,
  onCreate,
  onEdit,
  canManage,
  isFiltered = false,
  page,
  total,
  totalPages,
  onPageChange,
}: {
  items: PatientClientDTO[];
  selectedId?: string | null;
  onSelect: (patient: PatientClientDTO) => void;
  onOpenChart: (patient: PatientClientDTO) => void;
  onCreate: () => void;
  onEdit?: (patient: PatientClientDTO) => void;
  canManage: boolean;
  isFiltered?: boolean;
  page: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  const columns = useMemo<ColumnDef<PatientClientDTO>[]>(
    () => [
      {
        accessorKey: "fullName",
        header: "Paciente",
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            <PatientAvatar name={row.original.fullName} photoUrl={row.original.photoUrl} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">{row.original.fullName}</p>
              <p className="truncate text-xs text-muted-foreground">
                {row.original.cpf ? `CPF ${formatCpf(row.original.cpf)}` : "CPF —"}
              </p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "birthDate",
        header: "Nascimento",
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {row.original.birthDate
              ? new Intl.DateTimeFormat("pt-BR").format(new Date(row.original.birthDate))
              : "—"}
          </span>
        ),
      },
      {
        accessorKey: "phone",
        header: "Telefone",
        cell: ({ row }) => (
          <span className="text-sm">{formatPhone(row.original.phone) || "—"}</span>
        ),
      },
      {
        accessorKey: "email",
        header: "E-mail",
        cell: ({ row }) => (
          <span className="max-w-[12rem] truncate text-sm text-muted-foreground">
            {row.original.email ?? "—"}
          </span>
        ),
      },
      {
        accessorKey: "lastAppointmentAt",
        header: "Última visita",
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {row.original.lastAppointmentAt
              ? new Intl.DateTimeFormat("pt-BR").format(new Date(row.original.lastAppointmentAt))
              : "—"}
          </span>
        ),
      },
      {
        accessorKey: "nextAppointmentAt",
        header: "Próximo agendamento",
        cell: ({ row }) => (
          <span className="max-w-[14rem] truncate text-sm text-muted-foreground">
            {formatNextAppointment(row.original)}
          </span>
        ),
      },
      {
        accessorKey: "isActive",
        header: "Status",
        cell: ({ row }) => (
          <div className="space-y-0.5">
            <PatientStatusBadge isActive={row.original.isActive} status={row.original.status} />
            {row.original.upcomingAppointmentsCount > 0 ? (
              <p className="text-[11px] text-primary">
                {row.original.upcomingAppointmentsCount} consulta(s) futura(s)
              </p>
            ) : null}
          </div>
        ),
      },
      {
        id: "actions",
        header: "Ações",
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-0.5" onClick={(event) => event.stopPropagation()}>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={() => onOpenChart(row.original)}
              aria-label="Abrir prontuário"
            >
              <FileText className="size-3.5" />
            </Button>
            {onEdit ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={() => onEdit(row.original)}
                aria-label="Editar paciente"
              >
                <Pencil className="size-3.5" />
              </Button>
            ) : null}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  aria-label="Mais ações"
                >
                  <MoreHorizontal className="size-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => onOpenChart(row.original)}>
                  <FileText className="size-3.5" />
                  Abrir ficha
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => onSelect(row.original)}>
                  <Eye className="size-3.5" />
                  Ver resumo
                </DropdownMenuItem>
                {onEdit ? (
                  <DropdownMenuItem onSelect={() => onEdit(row.original)}>
                    <Pencil className="size-3.5" />
                    Editar
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      },
    ],
    [onEdit, onOpenChart, onSelect],
  );

  const table = useReactTable({
    data: items,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (items.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title={isFiltered ? "Nenhum paciente encontrado" : "Você ainda não possui pacientes"}
        description={
          isFiltered
            ? "Ajuste a busca ou os filtros, ou cadastre um paciente."
            : "Cadastre o primeiro paciente para abrir a ficha, o odontograma e os orçamentos."
        }
        actionLabel={canManage ? "Cadastrar paciente" : undefined}
        onAction={canManage ? onCreate : undefined}
      />
    );
  }

  const firstRow = (page - 1) * 20 + 1;
  const lastRow = Math.min(firstRow + items.length - 1, total);
  const pages = pageNumbers(page, totalPages);

  return (
    <div className="surface-card overflow-hidden">
      <ul className="divide-y divide-border md:hidden">
        {items.map((patient) => (
          <li key={patient.id} className="flex items-center gap-1 pr-1">
            <button
              type="button"
              onClick={() => onSelect(patient)}
              className={cn(
                "flex min-h-16 min-w-0 flex-1 items-center gap-3 px-3 py-2.5 text-left",
                selectedId === patient.id ? "bg-primary/5" : "",
              )}
            >
              <PatientAvatar name={patient.fullName} photoUrl={patient.photoUrl} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium text-foreground">{patient.fullName}</span>
                  <PatientStatusBadge isActive={patient.isActive} status={patient.status} />
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                  {formatPhone(patient.phone) || "Sem telefone"}
                  {patient.lastAppointmentAt
                    ? ` · ${new Intl.DateTimeFormat("pt-BR").format(new Date(patient.lastAppointmentAt))}`
                    : ""}
                </span>
              </span>
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-10 shrink-0"
                  aria-label="Mais ações"
                >
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => onOpenChart(patient)}>
                  <FileText className="size-3.5" />
                  Abrir ficha
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => onSelect(patient)}>
                  <Eye className="size-3.5" />
                  Ver resumo
                </DropdownMenuItem>
                {onEdit ? (
                  <DropdownMenuItem onSelect={() => onEdit(patient)}>
                    <Pencil className="size-3.5" />
                    Editar
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto md:block">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="surface-subtle hover:bg-transparent">
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className={cn(
                      "h-9 px-4 text-[11px] font-semibold uppercase tracking-[0.06em]",
                      header.column.id === "birthDate" && "hidden lg:table-cell",
                      header.column.id === "email" && "hidden xl:table-cell",
                      header.column.id === "nextAppointmentAt" && "hidden lg:table-cell",
                    )}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                className={cn(
                  "cursor-pointer",
                  selectedId === row.original.id ? "bg-primary/5 hover:bg-primary/10" : "",
                )}
                onClick={() => onSelect(row.original)}
                aria-selected={selectedId === row.original.id}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      "px-4 py-2.5",
                      cell.column.id === "birthDate" && "hidden lg:table-cell",
                      cell.column.id === "email" && "hidden xl:table-cell",
                      cell.column.id === "nextAppointmentAt" && "hidden lg:table-cell",
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-2.5">
        <p className="text-xs text-muted-foreground">
          Mostrando {firstRow} a {lastRow} de {total} pacientes
        </p>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-10 md:size-7"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Página anterior"
          >
            <ChevronLeft className="size-3.5" />
          </Button>
          <span className="px-2 text-xs tabular-nums text-muted-foreground md:hidden">
            {page} / {totalPages}
          </span>
          <div className="hidden items-center gap-1 md:flex">
            {pages.map((item, index) =>
              item === "ellipsis" ? (
                <span key={`e-${index}`} className="px-1 text-xs text-muted-foreground">
                  …
                </span>
              ) : (
                <Button
                  key={item}
                  type="button"
                  size="icon"
                  variant={item === page ? "default" : "outline"}
                  className="size-7 text-xs"
                  onClick={() => onPageChange(item)}
                >
                  {item}
                </Button>
              ),
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-10 md:size-7"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Próxima página"
          >
            <ChevronRight className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
