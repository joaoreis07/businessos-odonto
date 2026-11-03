import { schedulingConflictMessage } from "../utils/appointment-scheduling";
import type { AgendaTx } from "./agenda-slot-lock";

const overlapWhere = (startsAt: Date, endsAt: Date) => ({
  startsAt: { lt: endsAt },
  endsAt: { gt: startsAt },
});

export async function assertSlotAvailableInTx(
  tx: AgendaTx,
  companyId: string,
  input: {
    professionalId: string;
    startsAt: Date;
    endsAt: Date;
    excludeAppointmentId?: string;
  },
): Promise<void> {
  const { professionalId, startsAt, endsAt, excludeAppointmentId } = input;
  const overlap = overlapWhere(startsAt, endsAt);
  const [appointmentConflict, blockConflict] = await Promise.all([
    tx.appointment.count({
      where: {
        companyId,
        deletedAt: null,
        professionalId,
        status: { not: "CANCELED" },
        ...(excludeAppointmentId ? { id: { not: excludeAppointmentId } } : {}),
        ...overlap,
      },
    }),
    tx.scheduleBlock.count({
      where: {
        companyId,
        deletedAt: null,
        OR: [{ professionalId }, { professionalId: null }],
        ...overlap,
      },
    }),
  ]);
  if (appointmentConflict > 0) {
    throw new Error(schedulingConflictMessage("appointment"));
  }
  if (blockConflict > 0) {
    throw new Error(schedulingConflictMessage("block"));
  }
}
