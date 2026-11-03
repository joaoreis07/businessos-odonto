import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  unstable_cache: (fn: () => unknown) => fn,
}));

import { prisma } from "@/shared/lib/prisma";
import {
  createAppointment,
  getAgendaRange,
  rescheduleAppointment,
  updateAppointment,
} from "@/modules/agenda/services/agenda.service";
import { PrismaAgendaRepository } from "@/modules/agenda/repositories/prisma-agenda.repository";
import {
  isLocalIntegrationDatabase,
  loadProjectEnv,
  requireLocalIntegrationDatabase,
} from "./helpers/load-env";

loadProjectEnv();

const describeIntegration = isLocalIntegrationDatabase() ? describe : describe.skip;
const repo = new PrismaAgendaRepository();

let runAnchorMs = 0;

/** Horários únicos por execução, dentro do expediente (horário local). */
function slotInFuture(slotIndex: number) {
  const start = new Date(runAnchorMs);
  start.setDate(start.getDate() + 400 + slotIndex);
  start.setHours(10, (slotIndex * 7) % 50, 0, 0);
  const end = new Date(start.getTime() + 30 * 60_000);
  return { start, end };
}

describeIntegration("Agenda — CRUD e regras (PostgreSQL local)", () => {
  let companyId = "";
  let userId = "";
  let patientId = "";
  let professionalA = "";
  let professionalB = "";
  const createdAppointmentIds: string[] = [];
  const createdBlockIds: string[] = [];
  let otherCompanyId = "";

  beforeAll(async () => {
    await requireLocalIntegrationDatabase();
    runAnchorMs = Date.now();

    const admin = await prisma.user.findFirst({
      where: { email: "admin@odonto.demo", deletedAt: null },
      select: {
        id: true,
        memberships: {
          where: { deletedAt: null },
          take: 1,
          select: { companyId: true },
        },
      },
    });
    if (!admin?.memberships[0]) {
      throw new Error("Seed admin@odonto.demo ou membership ausente.");
    }
    userId = admin.id;
    companyId = admin.memberships[0].companyId;

    const professionals = await prisma.professional.findMany({
      where: { companyId, deletedAt: null },
      take: 2,
      orderBy: { name: "asc" },
    });
    if (professionals.length < 2) throw new Error("Seed precisa de 2 profissionais.");
    professionalA = professionals[0]!.id;
    professionalB = professionals[1]!.id;

    const patient = await prisma.patient.findFirst({
      where: { companyId, deletedAt: null },
      select: { id: true },
    });
    if (!patient) throw new Error("Seed precisa de paciente.");
    patientId = patient.id;

    const other = await prisma.company.create({
      data: { name: `Agenda isolation ${Date.now()}`, settings: { create: {} } },
    });
    otherCompanyId = other.id;
  });

  afterAll(async () => {
    if (createdBlockIds.length) {
      await prisma.scheduleBlock.updateMany({
        where: { id: { in: createdBlockIds } },
        data: { deletedAt: new Date() },
      });
    }
    if (createdAppointmentIds.length) {
      await prisma.appointment.updateMany({
        where: { id: { in: createdAppointmentIds } },
        data: { deletedAt: new Date(), status: "CANCELED" },
      });
    }
    if (otherCompanyId) {
      await prisma.company.delete({ where: { id: otherCompanyId } }).catch(() => undefined);
    }
  });

  it("cria, consulta, edita status, reagenda e cancela com persistência", async () => {
    const { start, end } = slotInFuture(1);

    const created = await createAppointment({
      companyId,
      userId,
      data: {
        patientId,
        professionalId: professionalA,
        startsAt: start.toISOString(),
        endsAt: end.toISOString(),
        procedure: "Integração agenda",
      },
    });
    expect(created).toHaveLength(1);
    createdAppointmentIds.push(created[0]!.id);

    const row = await prisma.appointment.findFirst({
      where: { id: created[0]!.id, companyId, deletedAt: null },
    });
    expect(row?.procedure).toBe("Integração agenda");

    const range = await getAgendaRange(companyId, {
      from: new Date(start.getTime() - 60_000),
      to: new Date(end.getTime() + 60_000),
      professionalIds: [professionalA],
    });
    expect(range.appointments.some((a) => a.id === created[0]!.id)).toBe(true);

    const confirmed = await updateAppointment({
      companyId,
      userId,
      data: { id: created[0]!.id, status: "CONFIRMED" },
    });
    expect(confirmed.status).toBe("CONFIRMED");

    const movedStart = new Date(start.getTime() + 60 * 60_000);
    const movedEnd = new Date(end.getTime() + 60 * 60_000);
    const rescheduled = await rescheduleAppointment({
      companyId,
      userId,
      id: created[0]!.id,
      startsAt: movedStart.toISOString(),
      endsAt: movedEnd.toISOString(),
    });
    expect(new Date(rescheduled.startsAt).getTime()).toBe(movedStart.getTime());

    const canceled = await updateAppointment({
      companyId,
      userId,
      data: { id: created[0]!.id, status: "CANCELED", cancelReason: "Teste" },
    });
    expect(canceled.status).toBe("CANCELED");
  });

  it("concorrência: apenas uma reserva no mesmo horário", async () => {
    const { start, end } = slotInFuture(2);
    const base = {
      companyId,
      userId,
      data: {
        patientId,
        professionalId: professionalA,
        startsAt: start.toISOString(),
        endsAt: end.toISOString(),
      },
    };

    const outcomes = await Promise.all([
      createAppointment(base).then((rows) => ({ ok: true as const, rows })).catch((error: Error) => ({
        ok: false as const,
        message: error.message,
      })),
      createAppointment(base).then((rows) => ({ ok: true as const, rows })).catch((error: Error) => ({
        ok: false as const,
        message: error.message,
      })),
    ]);

    const successes = outcomes.filter((o) => o.ok);
    const failures = outcomes.filter((o) => !o.ok);
    expect(successes).toHaveLength(1);
    expect(failures).toHaveLength(1);
    expect(failures[0]?.message).toMatch(/Conflito de horário|indisponível/i);

    for (const outcome of successes) {
      if (outcome.ok) createdAppointmentIds.push(outcome.rows[0]!.id);
    }

    const count = await prisma.appointment.count({
      where: {
        companyId,
        professionalId: professionalA,
        deletedAt: null,
        status: { not: "CANCELED" },
        startsAt: start,
        endsAt: end,
      },
    });
    expect(count).toBe(1);
  });

  it("profissionais diferentes podem ocupar o mesmo horário", async () => {
    const { start, end } = slotInFuture(3);
    const first = await createAppointment({
      companyId,
      userId,
      data: {
        patientId,
        professionalId: professionalA,
        startsAt: start.toISOString(),
        endsAt: end.toISOString(),
      },
    });
    const second = await createAppointment({
      companyId,
      userId,
      data: {
        patientId,
        professionalId: professionalB,
        startsAt: start.toISOString(),
        endsAt: end.toISOString(),
      },
    });
    createdAppointmentIds.push(first[0]!.id, second[0]!.id);
    expect(first[0]!.professionalId).not.toBe(second[0]!.professionalId);
  });

  it("isolamento entre clínicas (tenant)", async () => {
    const { start, end } = slotInFuture(4);
    const created = await createAppointment({
      companyId,
      userId,
      data: {
        patientId,
        professionalId: professionalA,
        startsAt: start.toISOString(),
        endsAt: end.toISOString(),
      },
    });
    const appointmentId = created[0]!.id;
    createdAppointmentIds.push(appointmentId);

    const foreign = await repo.findAppointment(otherCompanyId, appointmentId);
    expect(foreign).toBeNull();

    await expect(
      updateAppointment({
        companyId: otherCompanyId,
        userId,
        data: { id: appointmentId, status: "CONFIRMED" },
      }),
    ).rejects.toThrow(/não encontrada/i);
  });

  it("bloqueio de agenda impede agendamento no intervalo", async () => {
    const { start, end } = slotInFuture(5);
    const block = await prisma.scheduleBlock.create({
      data: {
        companyId,
        professionalId: professionalA,
        type: "BLOCK",
        title: "Integração — bloqueio",
        startsAt: start,
        endsAt: end,
      },
    });
    createdBlockIds.push(block.id);

    await expect(
      createAppointment({
        companyId,
        userId,
        data: {
          patientId,
          professionalId: professionalA,
          startsAt: start.toISOString(),
          endsAt: end.toISOString(),
        },
      }),
    ).rejects.toThrow(/bloqueado|indisponível/i);
  });

  it("lista de espera: agendar marca entrada como SCHEDULED", async () => {
    const { start, end } = slotInFuture(6);
    const entry = await prisma.waitingListEntry.create({
      data: {
        companyId,
        patientId,
        professionalId: professionalB,
        status: "WAITING",
        notes: "Teste integração",
      },
    });

    try {
      const created = await createAppointment({
        companyId,
        userId,
        data: {
          patientId,
          professionalId: professionalB,
          startsAt: start.toISOString(),
          endsAt: end.toISOString(),
          waitingListEntryId: entry.id,
        },
      });
      createdAppointmentIds.push(created[0]!.id);

      const updated = await prisma.waitingListEntry.findFirst({
        where: { id: entry.id, companyId },
      });
      expect(updated?.status).toBe("SCHEDULED");

      await expect(
        createAppointment({
          companyId,
          userId,
          data: {
            patientId,
            professionalId: professionalB,
            startsAt: new Date(start.getTime() + 120 * 60_000).toISOString(),
            endsAt: new Date(end.getTime() + 120 * 60_000).toISOString(),
            waitingListEntryId: entry.id,
          },
        }),
      ).rejects.toThrow(/lista de espera/i);
    } finally {
      await prisma.waitingListEntry.updateMany({
        where: { id: entry.id },
        data: { deletedAt: new Date() },
      });
    }
  });

  it("lista de espera: rejeita patientId divergente da entrada", async () => {
    const otherPatient = await prisma.patient.findFirst({
      where: { companyId, deletedAt: null, id: { not: patientId } },
      select: { id: true },
    });
    expect(otherPatient).toBeTruthy();
    if (!otherPatient) return;

    const { start, end } = slotInFuture(8);
    const entry = await prisma.waitingListEntry.create({
      data: {
        companyId,
        patientId,
        professionalId: professionalB,
        status: "WAITING",
      },
    });

    try {
      await expect(
        createAppointment({
          companyId,
          userId,
          data: {
            patientId: otherPatient.id,
            professionalId: professionalB,
            startsAt: start.toISOString(),
            endsAt: end.toISOString(),
            waitingListEntryId: entry.id,
          },
        }),
      ).rejects.toThrow(/lista de espera|Paciente não corresponde/i);
    } finally {
      await prisma.waitingListEntry.updateMany({
        where: { id: entry.id },
        data: { deletedAt: new Date() },
      });
    }
  });
});
