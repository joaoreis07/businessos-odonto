"use client";

import { useState, useTransition } from "react";
import { Ban, Globe, Link2, Monitor, Printer, Smartphone, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog";
import { Input } from "@/shared/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/components/ui/tooltip";
import { PatientAvatar } from "./patient-avatar";
import {
  PATIENT_CHART_COPY,
  PATIENT_CHART_HEADER_ICONS,
  chartIconTooltip,
  chartInitials,
  chartPhoneLabel,
  namesMatchForDelete,
  whatsappHref,
} from "../utils/patient-chart";

const ICONS = {
  delete: Trash2,
  block: Ban,
  print: Printer,
  monitor: Monitor,
  globe: Globe,
  link: Link2,
} as const;

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#25D366"
        d="M12.04 2C6.5 2 2 6.37 2 11.76c0 1.72.46 3.4 1.34 4.88L2 22l5.53-1.44a10.3 10.3 0 0 0 4.51 1.04h.01c5.54 0 10.04-4.37 10.04-9.76C22.09 6.37 17.58 2 12.04 2zm5.84 13.89c-.24.68-1.4 1.3-1.94 1.38-.5.08-1.12.11-1.81-.11-.42-.14-.95-.31-1.64-.6-2.89-1.24-4.77-4.14-4.92-4.33-.14-.2-1.18-1.56-1.18-2.98 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.15.12.32.02.52-.1.2-.14.32-.28.5-.14.17-.3.38-.42.51-.14.14-.28.3-.12.58.16.29.7 1.16 1.5 1.88 1.03.93 1.9 1.22 2.17 1.36.27.14.43.12.59-.07.16-.2.68-.79.86-1.06.18-.27.36-.22.6-.13.24.08 1.53.72 1.79.85.27.13.44.2.51.31.07.11.07.64-.17 1.32z"
      />
    </svg>
  );
}

function ChartStatusBadge({
  isActive,
  status,
}: {
  isActive: boolean;
  status: "ACTIVE" | "INACTIVE" | "BLOCKED";
}) {
  const label = status === "BLOCKED" ? "Bloqueado" : isActive ? "Ativo" : "Inativo";
  const tone =
    status === "BLOCKED" ? "bg-[#C62828]" : isActive ? "bg-[#1FA24A]" : "bg-[#9CA3AF]";
  return (
    <span
      className={`inline-flex h-[27px] min-w-[61px] items-center justify-center rounded-[6px] px-2 text-[15px] font-bold text-white ${tone}`}
    >
      {label}
    </span>
  );
}

export function PatientChartHeader({
  name,
  phone,
  photoUrl,
  isActive,
  status,
  canDelete = false,
  canManage = false,
  onDelete,
  onToggleActive,
}: {
  name: string;
  phone?: string | null;
  photoUrl?: string | null;
  isActive: boolean;
  status: "ACTIVE" | "INACTIVE" | "BLOCKED";
  canDelete?: boolean;
  canManage?: boolean;
  onDelete?: (confirmName: string) => Promise<boolean | void> | boolean | void;
  onToggleActive?: () => Promise<void> | void;
}) {
  const phoneLabel = chartPhoneLabel(phone);
  const hasPhone = phoneLabel !== PATIENT_CHART_COPY.noPhone;
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [typedName, setTypedName] = useState("");
  const [blockOpen, setBlockOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function runPrint() {
    window.print();
  }

  async function runCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copiado");
    } catch {
      toast.error("Não foi possível copiar o link");
    }
  }

  function confirmDelete() {
    if (!namesMatchForDelete(typedName, name) || !onDelete) return;
    startTransition(async () => {
      const ok = await onDelete(typedName);
      if (ok !== false) {
        setDeleteOpen(false);
        setTypedName("");
      }
    });
  }

  function confirmToggle() {
    if (!onToggleActive) return;
    startTransition(async () => {
      await onToggleActive();
      setBlockOpen(false);
    });
  }

  function onIconClick(key: (typeof PATIENT_CHART_HEADER_ICONS)[number]["key"]) {
    if (key === "print") {
      runPrint();
      return;
    }
    if (key === "link") {
      void runCopy();
      return;
    }
    if (key === "delete") {
      if (!canDelete) {
        toast.error("Você não tem permissão para excluir este paciente");
        return;
      }
      setTypedName("");
      setDeleteOpen(true);
      return;
    }
    if (key === "block") {
      if (!canManage) {
        toast.error("Você não tem permissão para inativar este paciente");
        return;
      }
      setBlockOpen(true);
    }
  }

  return (
    <header className="flex min-w-0 items-start justify-between gap-4 pb-[37px]">
      <div className="flex min-w-0 items-center gap-5">
        <PatientAvatar
          name={name}
          photoUrl={photoUrl}
          initials={chartInitials(name)}
          className="size-[130px] border-0"
          fallbackClassName="bg-[#F0F0EF] text-[52px] font-medium text-[#6B635C]"
        />
        <div className="min-w-0">
          <h1 className="truncate text-[34px] font-bold uppercase leading-tight tracking-normal text-[#111]">
            {name}
          </h1>
          <p className="mt-2 flex min-w-0 items-center gap-2 text-[19px] text-[#6B635C]">
            {hasPhone ? (
              <>
                <Smartphone className="size-[18px] shrink-0 text-[#9A938C]" strokeWidth={1.8} aria-hidden="true" />
                <span className="truncate">{phoneLabel}</span>
                <a
                  href={whatsappHref(phone ?? "")}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Abrir WhatsApp"
                  className="grid size-5 shrink-0 place-items-center"
                >
                  <WhatsAppIcon className="size-5" />
                </a>
              </>
            ) : (
              <span className="text-[#B0AAA4]">{PATIENT_CHART_COPY.noPhone}</span>
            )}
          </p>
          <div className="mt-2">
            <ChartStatusBadge isActive={isActive} status={status} />
          </div>
        </div>
      </div>
      <div className="flex shrink-0 items-start gap-[31px] pt-1">
        {PATIENT_CHART_HEADER_ICONS.map((item) => {
          const Icon = ICONS[item.key];
          const soon = item.mode === "soon";
          const label =
            item.key === "block" ? (isActive ? "Inativar" : "Reativar") : item.label;
          const button = (
            <button
              type="button"
              aria-label={label}
              title={soon ? "Em breve" : label}
              disabled={soon || pending}
              aria-disabled={soon || pending}
              className={
                item.key === "delete"
                  ? "grid size-6 place-items-center text-[#E53935] disabled:opacity-40"
                  : "grid size-6 place-items-center text-[#292524] disabled:cursor-not-allowed disabled:opacity-40"
              }
              onClick={() => {
                if (!soon) onIconClick(item.key);
              }}
            >
              <Icon className="size-6" strokeWidth={1.8} />
            </button>
          );
          if (!soon) return <span key={item.key}>{button}</span>;
          return (
            <Tooltip key={item.key}>
              <TooltipTrigger asChild>
                <span>{button}</span>
              </TooltipTrigger>
              <TooltipContent>{chartIconTooltip("soon")}</TooltipContent>
            </Tooltip>
          );
        })}
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Excluir paciente</DialogTitle>
            <DialogDescription>
              A exclusão é lógica (o registro permanece na clínica, oculto). Digite o nome completo
              do paciente para confirmar: <strong className="text-foreground">{name}</strong>
            </DialogDescription>
          </DialogHeader>
          <Input
            value={typedName}
            onChange={(event) => setTypedName(event.target.value)}
            placeholder="Nome completo"
            autoComplete="off"
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteOpen(false)}>
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={pending || !namesMatchForDelete(typedName, name)}
              onClick={confirmDelete}
            >
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={blockOpen} onOpenChange={setBlockOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{isActive ? "Inativar paciente" : "Reativar paciente"}</AlertDialogTitle>
            <AlertDialogDescription>
              {isActive
                ? "O paciente deixa de aparecer como ativo na clínica. Você pode reativá-lo depois."
                : "O paciente volta a aparecer como ativo na clínica."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmToggle} disabled={pending}>
              {isActive ? "Inativar" : "Reativar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </header>
  );
}
