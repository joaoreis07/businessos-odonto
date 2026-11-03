import { prisma } from "@/shared/lib/prisma";
import { assertSlotAvailableInTx } from "./agenda-slot-availability";
import {
  lockProfessionalAgenda,
  lockProfessionalAgendaPair,
  lockWaitingListEntry,
} from "./agenda-slot-lock";
import type {
  AppointmentListParams,
  AppointmentWithRelations,
  CreateAppointmentData,
  IAgendaRepository,
  ReturnAlertWithRelations,
  UpdateAppointmentData,
  WaitingListWithRelations,
} from "./agenda.repository";

const appointmentInclude = {
  patient: { select: { id: true, name: true, phone: true, email: true } },
  professional: { select: { id: true, name: true, color: true } },
  room: { select: { id: true, name: true } },
  chair: { select: { id: true, name: true } },
} as const;

export class PrismaAgendaRepository implements IAgendaRepository {
  listProfessionals(companyId: string) {
    return prisma.professional.findMany({
      where: { companyId, deletedAt: null },
      orderBy: { name: "asc" },
    });
  }

  listRooms(companyId: string) {
    return prisma.room.findMany({
      where: { companyId, deletedAt: null },
      orderBy: { name: "asc" },
    });
  }

  listChairs(companyId: string) {
    return prisma.chair.findMany({
      where: { companyId, deletedAt: null },
      orderBy: { name: "asc" },
    });
  }

  listAppointments(companyId: string, params: AppointmentListParams) {
    const statusFilter = params.includeCanceled
      ? params.status
      : (params.status ?? []).filter((s) => s !== "CANCELED");

    return prisma.appointment.findMany({
      where: {
        companyId,
        deletedAt: null,
        startsAt: { lt: params.to },
        endsAt: { gt: params.from },
        ...(params.professionalIds?.length
          ? { professionalId: { in: params.professionalIds } }
          : {}),
        ...(params.roomIds?.length ? { roomId: { in: params.roomIds } } : {}),
        ...(params.chairIds?.length ? { chairId: { in: params.chairIds } } : {}),
        ...(statusFilter?.length
          ? { status: { in: statusFilter } }
          : params.includeCanceled
            ? {}
            : { status: { not: "CANCELED" } }),
        ...(params.search
          ? {
              OR: [
                { patient: { name: { contains: params.search, mode: "insensitive" } } },
                { procedure: { contains: params.search, mode: "insensitive" } },
                { notes: { contains: params.search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: appointmentInclude,
      orderBy: { startsAt: "asc" },
    }) as Promise<AppointmentWithRelations[]>;
  }

  listBlocks(companyId: string, from: Date, to: Date) {
    return prisma.scheduleBlock.findMany({
      where: {
        companyId,
        deletedAt: null,
        startsAt: { lt: to },
        endsAt: { gt: from },
      },
      orderBy: { startsAt: "asc" },
    });
  }

  listWaiting(companyId: string) {
    return prisma.waitingListEntry.findMany({
      where: { companyId, deletedAt: null, status: "WAITING" },
      include: {
        patient: { select: { id: true, name: true } },
        professional: { select: { id: true, name: true } },
      },
      orderBy: [{ priority: "desc" }, { createdAt: "asc" }],
      take: 50,
    }) as Promise<WaitingListWithRelations[]>;
  }

  listReturnAlerts(companyId: string) {
    return prisma.returnAlert.findMany({
      where: {
        companyId,
        deletedAt: null,
        completedAt: null,
        dueDate: { lte: new Date(Date.now() + 1000 * 60 * 60 * 24 * 60) },
      },
      include: { patient: { select: { id: true, name: true } } },
      orderBy: { dueDate: "asc" },
      take: 40,
    }) as Promise<ReturnAlertWithRelations[]>;
  }

  findAppointment(companyId: string, id: string) {
    return prisma.appointment.findFirst({
      where: { id, companyId, deletedAt: null },
      include: appointmentInclude,
    }) as Promise<AppointmentWithRelations | null>;
  }

  findProfessional(companyId: string, professionalId: string) {
    return prisma.professional.findFirst({
      where: { id: professionalId, companyId, deletedAt: null },
      select: { id: true },
    });
  }

  async createAppointment(companyId: string, data: CreateAppointmentData) {
    const [created] = await this.createAppointmentsMany(companyId, [data]);
    return created!;
  }

  async createAppointmentsMany(
    companyId: string,
    data: CreateAppointmentData[],
    options?: { waitingListEntryId?: string },
  ) {
    const created: AppointmentWithRelations[] = [];
    for (let index = 0; index < data.length; index += 1) {
      const item = data[index]!;
      const waitingListEntryId =
        index === 0 ? options?.waitingListEntryId : undefined;
      const row = await prisma.$transaction(async (tx) => {
        await lockProfessionalAgenda(tx, companyId, item.professionalId);
        if (waitingListEntryId) {
          await lockWaitingListEntry(tx, waitingListEntryId);
          const entry = await tx.waitingListEntry.findFirst({
            where: {
              id: waitingListEntryId,
              companyId,
              deletedAt: null,
              status: "WAITING",
            },
          });
          if (!entry) {
            throw new Error("Entrada da lista de espera não está disponível para agendamento");
          }
          if (entry.patientId !== item.patientId) {
            throw new Error("Paciente não corresponde à entrada da lista de espera");
          }
          if (
            entry.professionalId &&
            entry.professionalId !== item.professionalId
          ) {
            throw new Error("Profissional não corresponde à preferência da lista de espera");
          }
        }
        await assertSlotAvailableInTx(tx, companyId, {
          professionalId: item.professionalId,
          startsAt: item.startsAt,
          endsAt: item.endsAt,
        });
        const appointment = await tx.appointment.create({
          data: {
            companyId,
            patientId: item.patientId,
            professionalId: item.professionalId,
            roomId: item.roomId ?? null,
            chairId: item.chairId ?? null,
            status: item.status ?? "SCHEDULED",
            title: item.title ?? null,
            procedure: item.procedure ?? null,
            notes: item.notes ?? null,
            startsAt: item.startsAt,
            endsAt: item.endsAt,
            recurrenceRule: item.recurrenceRule ?? null,
            recurrenceGroupId: item.recurrenceGroupId ?? null,
          },
          include: appointmentInclude,
        });
        if (waitingListEntryId) {
          const marked = await tx.waitingListEntry.updateMany({
            where: {
              id: waitingListEntryId,
              companyId,
              deletedAt: null,
              status: "WAITING",
              patientId: item.patientId,
            },
            data: { status: "SCHEDULED" },
          });
          if (marked.count !== 1) {
            throw new Error("Entrada da lista de espera não está disponível para agendamento");
          }
        }
        return appointment;
      });
      created.push(row as AppointmentWithRelations);
    }
    return created;
  }

  async assertSlotAvailable(
    companyId: string,
    input: {
      professionalId: string;
      startsAt: Date;
      endsAt: Date;
      excludeAppointmentId?: string;
    },
  ) {
    await prisma.$transaction(async (tx) => {
      await lockProfessionalAgenda(tx, companyId, input.professionalId);
      await assertSlotAvailableInTx(tx, companyId, input);
    });
  }

  async updateAppointment(companyId: string, id: string, data: UpdateAppointmentData) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.appointment.findFirst({
        where: { id, companyId, deletedAt: null },
      });
      if (!existing) throw new Error("Consulta não encontrada");

      const startsAt = data.startsAt ?? existing.startsAt;
      const endsAt = data.endsAt ?? existing.endsAt;
      const professionalId = data.professionalId ?? existing.professionalId;
      const nextStatus = data.status ?? existing.status;

      await lockProfessionalAgendaPair(
        tx,
        companyId,
        existing.professionalId,
        professionalId,
      );

      if (nextStatus !== "CANCELED") {
        await assertSlotAvailableInTx(tx, companyId, {
          professionalId,
          startsAt,
          endsAt,
          excludeAppointmentId: id,
        });
      }

      const result = await tx.appointment.updateMany({
        where: { id, companyId, deletedAt: null },
        data,
      });
      if (result.count === 0) throw new Error("Consulta não encontrada");
      const row = await tx.appointment.findFirst({
        where: { id, companyId },
        include: appointmentInclude,
      });
      if (!row) throw new Error("Consulta não encontrada");
      return row as AppointmentWithRelations;
    });
  }

  async softDeleteAppointment(companyId: string, id: string) {
    const existing = await prisma.appointment.findFirst({
      where: { id, companyId, deletedAt: null },
    });
    if (!existing) throw new Error("Consulta não encontrada");
    await prisma.appointment.update({
      where: { id },
      data: { deletedAt: new Date(), status: "CANCELED", canceledAt: new Date() },
    });
  }

  /** Lookup only. The previous name-create branch had no caller and was removed. */
  async findOrCreatePatient(companyId: string, input: { id: string }) {
    const existing = await prisma.patient.findFirst({
      where: { id: input.id, companyId, deletedAt: null },
    });
    if (!existing) throw new Error("Paciente não encontrado");
    return existing;
  }

  createBlock(companyId: string, data: {
    type: "LUNCH" | "UNAVAILABLE" | "BLOCK" | "HOLIDAY";
    title?: string | null;
    professionalId?: string | null;
    roomId?: string | null;
    startsAt: Date;
    endsAt: Date;
    allDay?: boolean;
  }) {
    return prisma.scheduleBlock.create({
      data: {
        companyId,
        type: data.type,
        title: data.title ?? null,
        professionalId: data.professionalId ?? null,
        roomId: data.roomId ?? null,
        startsAt: data.startsAt,
        endsAt: data.endsAt,
        allDay: data.allDay ?? false,
      },
    });
  }

  createWaitingEntry(
    companyId: string,
    data: {
      patientId: string;
      professionalId?: string | null;
      preferredDate?: Date | null;
      notes?: string | null;
      priority?: number;
    },
  ) {
    return prisma.waitingListEntry.create({
      data: {
        companyId,
        patientId: data.patientId,
        professionalId: data.professionalId ?? null,
        preferredDate: data.preferredDate ?? null,
        notes: data.notes ?? null,
        priority: data.priority ?? 0,
      },
      include: {
        patient: { select: { id: true, name: true } },
        professional: { select: { id: true, name: true } },
      },
    }) as Promise<WaitingListWithRelations>;
  }

  createReturnAlert(
    companyId: string,
    data: {
      patientId: string;
      dueDate: Date;
      reason?: string | null;
      notes?: string | null;
    },
  ) {
    return prisma.returnAlert.create({
      data: {
        companyId,
        patientId: data.patientId,
        dueDate: data.dueDate,
        reason: data.reason ?? null,
        notes: data.notes ?? null,
      },
      include: { patient: { select: { id: true, name: true } } },
    }) as Promise<ReturnAlertWithRelations>;
  }

  async completeReturnAlert(companyId: string, id: string) {
    const row = await prisma.returnAlert.findFirst({
      where: { id, companyId, deletedAt: null },
    });
    if (!row) throw new Error("Alerta não encontrado");
    await prisma.returnAlert.update({
      where: { id },
      data: { completedAt: new Date() },
    });
  }

  searchPatients(companyId: string, query: string) {
    return prisma.patient.findMany({
      where: {
        companyId,
        deletedAt: null,
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { phone: { contains: query, mode: "insensitive" } },
          { document: { contains: query, mode: "insensitive" } },
        ],
      },
      take: 12,
      orderBy: { name: "asc" },
    });
  }
}
