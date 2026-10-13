import type { AppointmentStatus } from "@prisma/client";
import type { DemoAppointment } from "./data";

type SeedRow = [string, string, string, string, string?];

const rows: Record<number, SeedRow[]> = {
  1: [
    ["08:00", "08:30", "Beatriz Lemos", "Avaliação"], ["08:30", "09:00", "Carlos Eduardo", "Limpeza"],
    ["09:00", "09:30", "Ari Carvalho", "Avaliação", "Confirmado"], ["09:30", "10:00", "Ana Maria Costa", "Retorno"],
    ["10:00", "11:00", "Solange do Carmo", "Limpeza", "Confirmado"], ["11:00", "13:00", "Inês Pinheiro", "Restauração", "2h"],
    ["11:30", "12:00", "Paulo Souza", "Emergência", "Urgente"], ["12:00", "12:30", "Helena Castro", "Retorno"],
    ["13:00", "13:30", "Tiago Nunes", "Limpeza"], ["13:30", "14:00", "Rosangela Barbosa", "Clareamento"],
    ["14:00", "14:30", "Cristiane Ribeiro", "Revisão"], ["14:30", "15:00", "Fernanda Lima", "Retorno"],
    ["15:00", "16:00", "Michel Freitas", "Extração", "Confirmado"], ["16:00", "16:30", "Guilherme Henrique", "Avaliação"],
    ["16:30", "17:30", "Maria Madalena", "Prótese"], ["17:30", "18:00", "David Souza", "Retorno"],
  ],
  2: [
    ["08:30", "09:30", "Luiz Gabriel Gomes", "Ortodontia"], ["10:00", "10:30", "João Gabriel", "Manutenção"],
    ["10:30", "11:30", "Noemi de Oliveira", "Implante", "Confirmado"], ["13:00", "14:30", "Adroaldo Alves", "Prótese", "1h30"],
    ["13:30", "14:00", "Rodrigo Aparecido", "Avaliação"], ["15:30", "16:30", "Jamilson da Silva", "Canal"],
    ["16:30", "17:00", "Maria José Pereira", "Retorno"],
  ],
  3: [
    ["08:00", "09:00", "Joana Viana", "Limpeza"], ["09:30", "11:00", "Jose Carlos Santos", "Restauração", "1h30"],
    ["11:00", "11:30", "Edneia Aparecida", "Revisão"], ["13:00", "14:00", "Mathe Felipe", "Facetas"],
    ["14:30", "15:30", "Helois Shot", "Ortodontia"], ["16:00", "16:30", "Lucas Prado", "Retorno"],
  ],
  4: [
    ["09:00", "09:30", "Gessica Alves", "Retorno"], ["10:00", "11:30", "Catarina Silva", "Prótese", "1h30"],
    ["14:00", "15:00", "Rosa Maria", "Canal"], ["16:00", "16:30", "Anny Gabriele", "Avaliação"],
  ],
  5: [
    ["08:30", "09:00", "Eliane Aparecida", "Limpeza"], ["09:00", "10:00", "Gesisa Ribeiro", "Clareamento"],
    ["10:00", "10:30", "Dorval Pereci", "Retorno"], ["10:30", "12:00", "Rodrigo dos Santos", "Implante", "1h30"],
    ["11:00", "11:30", "Regiel de Souza", "Emergência", "Urgente"], ["13:00", "14:00", "Maria de Fatima", "Restauração"],
    ["14:30", "16:00", "Rosilene Aparecida", "Canal", "1h30"], ["15:00", "15:30", "Jean de Oliveira", "Retorno"],
    ["16:30", "17:30", "Nelson Gracia", "Extração"], ["16:45", "17:30", "Gabriel Alves", "Avaliação"],
  ],
};

const professionals = ["marina", "thiago", "leonardo", "raissa", "vitor"] as const;
const minutes = (time: string) => { const [hour, minute] = time.split(":").map(Number); return hour * 60 + minute; };
const slot = (time: string) => (minutes(time) - 480) / 30 + 1;
const statusFor = (day: number, start: string, end: string, chip?: string): AppointmentStatus => {
  if (chip === "Confirmado") return "CONFIRMED";
  if (chip === "Urgente") return "WAITING";
  if (day < 3 || (day === 3 && minutes(end) <= 14 * 60 + 13)) return "COMPLETED";
  if (day === 3 && minutes(start) <= 14 * 60 + 13 && minutes(end) > 14 * 60 + 13) return "IN_PROGRESS";
  return day === 3 ? "CONFIRMED" : "SCHEDULED";
};

export const DEMO_REFERENCE_APPOINTMENTS: DemoAppointment[] = Object.entries(rows).flatMap(([dayText, dayRows]) => {
  const day = Number(dayText);
  return dayRows.map(([time, endTime, patientName, procedure, chipLabel], index) => {
    const patientId = `agenda-seed-${patientName.toLocaleLowerCase("pt-BR").replace(/[^a-z0-9]+/g, "-")}`;
    return {
      id: `agenda-reference-${day}-${index}`, patientId, patientName, time: time as DemoAppointment["time"], procedure,
      professionalId: professionals[day - 1], professionalName: ["Dra. Marina Oliveira", "Dr. Thiago Amaral", "Dr. Leonardo da Rosa", "Dra. Raissa Mariane", "Dr. Vitor Baggio"][day - 1],
      status: statusFor(day, time, endTime, chipLabel), day, start: slot(time), span: (minutes(endTime) - minutes(time)) / 30, weekOffset: 0,
      endTime, chipLabel, patientPhone: patientName === "Carlos Eduardo" ? "+55 (43) 973870-1870" : patientName === "Inês Pinheiro" ? "+55 (43) 99671-2846" : undefined,
      financialOk: patientName !== "Carlos Eduardo",
      notes: patientName === "Carlos Eduardo" ? "Preferência por WhatsApp" : undefined,
    };
  });
});

export function getReferenceAgendaCounts() {
  return [1, 2, 3, 4, 5].map((day) => DEMO_REFERENCE_APPOINTMENTS.filter((item) => item.day === day).length);
}

export function getReferenceCardGeometry(item: DemoAppointment) {
  const start = minutes(item.time);
  const end = minutes(item.endTime ?? item.time);
  return { top: ((start - 480) / 30) * 40 + 1, height: ((end - start) / 30) * 40 - 2 };
}

export function getReferenceCardLanes(items: DemoAppointment[]) {
  const sorted = [...items].sort((a, b) => a.start - b.start || b.span - a.span || a.patientName.localeCompare(b.patientName, "pt-BR"));
  const placed: { item: DemoAppointment; lane: number; laneCount: number }[] = [];
  let cluster: typeof placed = [];
  let clusterEnd = -1;
  let laneEnds: number[] = [];
  const flush = () => {
    const laneCount = Math.max(1, laneEnds.length);
    for (const entry of cluster) entry.laneCount = laneCount;
    placed.push(...cluster);
    cluster = [];
    laneEnds = [];
    clusterEnd = -1;
  };
  for (const item of sorted) {
    const end = item.start + item.span;
    if (cluster.length && item.start >= clusterEnd) flush();
    let lane = laneEnds.findIndex((laneEnd) => laneEnd <= item.start);
    if (lane < 0) lane = laneEnds.length;
    laneEnds[lane] = end;
    clusterEnd = Math.max(clusterEnd, end);
    cluster.push({ item, lane, laneCount: 1 });
  }
  if (cluster.length) flush();
  return placed;
}

export function getReferenceLaneStyle(lane: number, laneCount: number) {
  if (laneCount === 2) return { left: lane === 0 ? 0 : 63, width: lane === 0 ? 62 : 36, zIndex: lane === 0 ? 1 : 2 };
  if (laneCount >= 3) return { left: lane === 0 ? 0 : 50 + ((lane - 1) * 50) / (laneCount - 1), width: lane === 0 ? 50 : 50 / (laneCount - 1), zIndex: lane + 1 };
  return { left: 0, width: 100, zIndex: 1 };
}
