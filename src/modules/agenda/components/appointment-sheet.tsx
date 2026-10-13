"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import Link from "next/link";
import { CalendarDays, ChevronDown, DollarSign, FilePlus2, MessageCircle, MessageSquarePlus, Tag, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { updateAppointmentAction } from "../actions/agenda.actions";
import type { AppointmentClientDTO } from "../dto/agenda.dto";
import { STATUS_META, formatTime } from "../utils/agenda.utils";

const STATUS_DOT: Record<AppointmentClientDTO["status"], string> = {
  SCHEDULED: "#4d94ff",
  CONFIRMED: "#0e9f8e",
  WAITING: "#f59e0b",
  IN_PROGRESS: "#f59e0b",
  COMPLETED: "#5fb865",
  CANCELED: "#e5484d",
  NO_SHOW: "#e5484d",
};

export function AppointmentSheet({
  appointment,
  anchorRect,
  open,
  onOpenChange,
  onUpdated,
  canManage,
  canViewFinance = false,
}: {
  appointment: AppointmentClientDTO | null;
  anchorRect: DOMRect | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdated: (appointment: AppointmentClientDTO) => void;
  canManage: boolean;
  canViewFinance?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [position, setPosition] = useState({ left: 8, top: 8 });
  const panelRef = useRef<HTMLDivElement>(null);
  const appointmentId = appointment?.id;

  useEffect(() => {
    if (!open) return;
    const place = () => {
      const panel = panelRef.current;
      if (!panel) return;
      const panelRect = panel.getBoundingClientRect();
      const width = panelRect.width || 405;
      const height = panelRect.height || 380;
      let left = anchorRect ? anchorRect.right + 10 : (window.innerWidth - width) / 2;
      if (anchorRect && left + width > window.innerWidth - 8) left = anchorRect.left - width - 10;
      left = Math.max(8, Math.min(left, window.innerWidth - width - 8));
      const top = anchorRect ? anchorRect.top : (window.innerHeight - height) / 2;
      setPosition({ left, top: Math.max(8, Math.min(top, window.innerHeight - height - 8)) });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchorRect, open, appointmentId]);

  if (!appointment) return null;

  const initials = appointment.patientName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const date = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "long" }).format(new Date(appointment.startsAt));
  const createdAt = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(appointment.createdAt));
  const phone = appointment.patientPhone?.replace(/\D/g, "");

  function setStatus(next: AppointmentClientDTO["status"]) {
    if (!appointmentId || next === "CANCELED" && !window.confirm("Confirma o cancelamento desta consulta?")) return;
    startTransition(async () => {
      const result = await updateAppointmentAction({
        id: appointmentId,
        status: next,
        ...(next === "CANCELED" ? { cancelReason: "Cancelado pela clínica" } : {}),
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      onUpdated(result.data);
      toast.success(result.message ?? "Agendamento atualizado");
    });
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange} modal={false}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          ref={panelRef}
          onInteractOutside={() => onOpenChange(false)}
          className="fixed z-[100] overflow-hidden rounded-[12px] border border-[#dfe3ea] bg-white p-0 text-[#333e55] shadow-[0_14px_40px_rgba(15,30,60,.28)] outline-none"
          style={{
            left: position.left,
            top: position.top,
            width: 596,
            maxHeight: "min(90dvh, 820px)",
            transform: "scale(.68)",
            transformOrigin: "top left",
          }}
        >
          <DialogPrimitive.Title className="sr-only">Consulta de {appointment.patientName}</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">Detalhes e ações da consulta selecionada.</DialogPrimitive.Description>
          <div className="h-4 bg-[#0e7a71]" />

          <div className="flex h-[105px] items-center gap-[30px] border-b border-[#e4e7ee] px-7">
            <div className="grid size-[70px] shrink-0 place-items-center rounded-full bg-[#f0f0f2] text-[22px] font-medium text-[#8a5a33]">{initials}</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[24px] font-bold leading-[1.15] tracking-[.2px] text-[#1f2a44]">{appointment.patientName.toLocaleUpperCase("pt-BR")}</p>
              <p className="mt-[5px] text-[18px] text-[#4d576c]">{appointment.patientPhone ?? "Telefone não informado"}</p>
            </div>
            <DialogPrimitive.Close className="grid size-[34px] shrink-0 place-items-center rounded-md text-[#3c4a63] hover:bg-muted" aria-label="Fechar detalhes">
              <X className="size-[22px]" />
            </DialogPrimitive.Close>
          </div>

          <div className="flex h-[78px] items-center gap-5 px-7">
            <div className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-[#eef1f6]"><UserRound className="size-[22px]" /></div>
            <Link href={`/app/patients/${appointment.patientId}`} className="text-[17px] font-bold text-[#f26a21] hover:underline">Prontuário</Link>
            <div className="ml-auto flex items-center gap-2">
              {phone ? <a className="grid size-10 place-items-center rounded-[10px] bg-[#eef5ef] text-[#2f3d59]" href={`https://wa.me/${phone}`} target="_blank" rel="noreferrer" aria-label="Conversar pelo WhatsApp"><MessageCircle className="size-[22px]" /></a> : null}
              <Link className="grid size-10 place-items-center rounded-[10px] bg-[#f1f2f5] text-[#2f3d59]" href={`/app/patients/${appointment.patientId}`} aria-label="Abrir prontuário"><FilePlus2 className="size-[22px]" /></Link>
              {canViewFinance ? <Link className="grid size-10 place-items-center rounded-[10px] bg-[#f1f2f5] text-[#2f3d59]" href={`/app/finance?patientId=${appointment.patientId}`} aria-label="Abrir financeiro do paciente"><DollarSign className="size-[22px]" /></Link> : null}
            </div>
          </div>

          <div className="mx-7 flex h-11 items-center gap-5 rounded-lg bg-[#eef1f6] text-[16px]">
            <div className="grid size-10 shrink-0 place-items-center"><MessageSquarePlus className="size-[22px]" /></div>
            <p className="truncate"><b>Observações:</b> {appointment.notes || "Sem observações"}</p>
          </div>

          <div className="mx-7 mt-2 flex h-[38px] items-center justify-center rounded-md bg-[#eef1f6] text-[16px] font-bold text-[#5c667a]">
            {appointment.procedure ?? appointment.title ?? "Consulta"}
          </div>

          <div className="mt-5 flex h-10 items-center gap-5 px-7">
            <div className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-[#eef1f6]"><CalendarDays className="size-[22px]" /></div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[16.5px] font-semibold text-[#3a465f]">{date} | {formatTime(appointment.startsAt)} – {formatTime(appointment.endsAt)}</p>
              <p className="truncate text-[16px] text-[#5c667a]">{appointment.professionalName.toLocaleUpperCase("pt-BR")}</p>
            </div>
          </div>

          <div className="mx-7 mt-5 flex h-[45px] items-center gap-3 rounded-lg border border-[#dfe3ea] px-5 text-[14.5px] text-[#5c667a]">
            <Tag className="size-5 text-[#6b778c]" />
            <span>Procedimento</span>
            <span className="ml-auto truncate text-[#1d4ed8]">{appointment.procedure ?? appointment.title ?? "Sem categoria"}</span>
          </div>

          <div className="mt-5 flex h-16 items-center justify-between gap-4 bg-[#edf1f7] px-[18px] pl-[38px] text-[14px] font-semibold leading-[1.55] text-[#3f4a5f]">
            <span>Agendado em<br />{createdAt}</span>
            <label className="relative h-10 w-[143px] shrink-0">
              <span className="absolute left-[11px] top-[11px] size-[18px] rounded-full" style={{ backgroundColor: STATUS_DOT[appointment.status] }} />
              <select
                aria-label="Status da consulta"
                value={appointment.status}
                disabled={!canManage || pending}
                onChange={(event) => setStatus(event.target.value as AppointmentClientDTO["status"])}
                className="h-10 w-full appearance-none rounded-md border border-[#9ca8be] bg-white pl-[42px] pr-8 text-[15px] font-medium text-[#333e55] disabled:opacity-70"
              >
                {(Object.keys(STATUS_META) as AppointmentClientDTO["status"][]).map((key) => <option key={key} value={key}>{STATUS_META[key].label}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-[10px] size-5" />
            </label>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
