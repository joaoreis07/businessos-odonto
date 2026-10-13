import type { AppointmentStatus } from "@prisma/client";
import type {
  DemoAppointment,
  DemoBudget,
  DemoFileItem,
  DemoHistoryItem,
  DemoInstallment,
  DemoNote,
  DemoPatient,
  DemoReceipt,
  DemoTreatment,
} from "./data";

const PROFESSIONALS = [
  { id: "marina" as const, name: "Dra. Marina Oliveira" },
  { id: "thiago" as const, name: "Dr. Thiago Amaral" },
  { id: "leonardo" as const, name: "Dr. Leonardo da Rosa" },
  { id: "raissa" as const, name: "Dra. Raissa Mariane" },
  { id: "vitor" as const, name: "Dr. Vitor Baggio" },
];

const PROCEDURES = [
  "Avaliação",
  "Profilaxia",
  "Restauração",
  "Canal",
  "Clareamento",
  "Retorno",
  "Extração",
  "Ortodontia",
  "Prótese",
  "Emergência",
  "Aplicação de flúor",
  "Manutenção",
] as const;

function slotStart(time: string) {
  const index = [
    "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
    "11:00", "11:30", "12:00", "12:30", "13:00", "13:30",
    "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
    "17:00", "17:30", "18:00", "18:30", "19:00",
  ].indexOf(time);
  return index >= 0 ? index + 1 : 1;
}

function fictionalPatient(
  index: number,
  input: {
    id: string;
    name: string;
    preferredName: string;
    gender: DemoPatient["gender"];
    birthDate: string;
    lastVisit: string | null;
    profession: string;
    status?: DemoPatient["status"];
    insurance?: string;
    maritalStatus?: DemoPatient["maritalStatus"];
  },
): DemoPatient {
  return {
    id: input.id,
    name: input.name,
    preferredName: input.preferredName,
    gender: input.gender,
    birthDate: input.birthDate,
    lastVisit: input.lastVisit,
    profession: input.profession,
    status: input.status ?? "ACTIVE",
    insurance: input.insurance ?? "Não possui",
    maritalStatus: input.maritalStatus ?? "SINGLE",
    phone: `(00) 00000-${String(101 + index).padStart(4, "0")}`,
    email: `${input.id.replaceAll("-", ".")}@exemplo.demo`,
    allergies: "Nenhuma conhecida (demonstração)",
    observations: "Paciente fictício para demonstração da ficha.",
  };
}

export const DEMO_PATIENTS: DemoPatient[] = [
  fictionalPatient(0, {
    id: "carlos-mendes",
    name: "Carlos Mendes",
    preferredName: "Carlos",
    gender: "MALE",
    birthDate: "14/06/1984",
    lastVisit: "02/09/2026",
    profession: "Designer",
    maritalStatus: "MARRIED",
  }),
  fictionalPatient(1, {
    id: "fernanda-souza",
    name: "Fernanda Souza",
    preferredName: "Fernanda",
    gender: "FEMALE",
    birthDate: "22/11/1991",
    lastVisit: "28/08/2026",
    profession: "Professora",
  }),
  fictionalPatient(2, {
    id: "helena-duarte",
    name: "Helena Duarte",
    preferredName: "Helena",
    gender: "FEMALE",
    birthDate: "03/04/1976",
    lastVisit: "19/08/2026",
    profession: "Contadora",
    maritalStatus: "MARRIED",
  }),
  fictionalPatient(3, {
    id: "beatriz-nogueira",
    name: "Beatriz Nogueira",
    preferredName: "Beatriz",
    gender: "FEMALE",
    birthDate: "09/01/1998",
    lastVisit: "11/04/2026",
    profession: "Estudante",
    status: "INACTIVE",
  }),
  fictionalPatient(4, {
    id: "lucas-almeida",
    name: "Lucas Almeida",
    preferredName: "Lucas",
    gender: "MALE",
    birthDate: "19/03/1988",
    lastVisit: "10/09/2026",
    profession: "Engenheiro",
    insurance: "Unimed",
    maritalStatus: "MARRIED",
  }),
  fictionalPatient(5, {
    id: "mariana-castro",
    name: "Mariana Castro",
    preferredName: "Mariana",
    gender: "FEMALE",
    birthDate: "07/09/1993",
    lastVisit: "12/09/2026",
    profession: "Advogada",
    insurance: "Bradesco Dental",
  }),
  fictionalPatient(6, {
    id: "pedro-lima",
    name: "Pedro Lima",
    preferredName: "Pedro",
    gender: "MALE",
    birthDate: "25/12/1979",
    lastVisit: "08/09/2026",
    profession: "Comerciante",
    maritalStatus: "MARRIED",
  }),
  fictionalPatient(7, {
    id: "juliana-ramos",
    name: "Juliana Ramos",
    preferredName: "Juliana",
    gender: "FEMALE",
    birthDate: "16/05/1986",
    lastVisit: "05/09/2026",
    profession: "Enfermeira",
    insurance: "Amil",
    maritalStatus: "MARRIED",
  }),
  fictionalPatient(8, {
    id: "rafael-teixeira",
    name: "Rafael Teixeira",
    preferredName: "Rafael",
    gender: "MALE",
    birthDate: "02/02/1990",
    lastVisit: "01/09/2026",
    profession: "Arquiteto",
  }),
  fictionalPatient(9, {
    id: "camila-freitas",
    name: "Camila Freitas",
    preferredName: "Camila",
    gender: "FEMALE",
    birthDate: "30/09/1995",
    lastVisit: "15/09/2026",
    profession: "Nutricionista",
    insurance: "Unimed",
  }),
  fictionalPatient(10, {
    id: "andre-barbosa",
    name: "André Barbosa",
    preferredName: "André",
    gender: "MALE",
    birthDate: "11/07/1972",
    lastVisit: "09/09/2026",
    profession: "Empresário",
    maritalStatus: "MARRIED",
    insurance: "Bradesco Dental",
  }),
  fictionalPatient(11, {
    id: "patricia-moura",
    name: "Patrícia Moura",
    preferredName: "Patrícia",
    gender: "FEMALE",
    birthDate: "18/08/1981",
    lastVisit: "04/09/2026",
    profession: "Psicóloga",
    maritalStatus: "DIVORCED",
  }),
  fictionalPatient(12, {
    id: "felipe-nunes",
    name: "Felipe Nunes",
    preferredName: "Felipe",
    gender: "MALE",
    birthDate: "21/01/1999",
    lastVisit: null,
    profession: "Estudante",
  }),
  fictionalPatient(13, {
    id: "sofia-andrade",
    name: "Sofia Andrade",
    preferredName: "Sofia",
    gender: "FEMALE",
    birthDate: "08/10/1987",
    lastVisit: "13/09/2026",
    profession: "Farmacêutica",
    maritalStatus: "MARRIED",
    insurance: "Amil",
  }),
  fictionalPatient(14, {
    id: "gustavo-pires",
    name: "Gustavo Pires",
    preferredName: "Gustavo",
    gender: "MALE",
    birthDate: "04/04/1975",
    lastVisit: "07/09/2026",
    profession: "Motorista",
    maritalStatus: "MARRIED",
  }),
  fictionalPatient(15, {
    id: "larissa-campos",
    name: "Larissa Campos",
    preferredName: "Larissa",
    gender: "FEMALE",
    birthDate: "27/06/1994",
    lastVisit: "11/09/2026",
    profession: "Publicitária",
  }),
  fictionalPatient(16, {
    id: "bruno-ferreira",
    name: "Bruno Ferreira",
    preferredName: "Bruno",
    gender: "MALE",
    birthDate: "15/09/1983",
    lastVisit: "03/09/2026",
    profession: "Analista",
    maritalStatus: "MARRIED",
    insurance: "Unimed",
  }),
  fictionalPatient(17, {
    id: "isabela-rocha",
    name: "Isabela Rocha",
    preferredName: "Isabela",
    gender: "FEMALE",
    birthDate: "12/03/2001",
    lastVisit: null,
    profession: "Estudante",
  }),
  fictionalPatient(18, {
    id: "diego-santos",
    name: "Diego Santos",
    preferredName: "Diego",
    gender: "MALE",
    birthDate: "06/11/1968",
    lastVisit: "16/09/2026",
    profession: "Aposentado",
    maritalStatus: "MARRIED",
  }),
  fictionalPatient(19, {
    id: "amanda-vieira",
    name: "Amanda Vieira",
    preferredName: "Amanda",
    gender: "FEMALE",
    birthDate: "23/07/1992",
    lastVisit: "06/09/2026",
    profession: "Recepcionista",
    insurance: "Amil",
  }),
  fictionalPatient(20, {
    id: "thiago-moreira",
    name: "Thiago Moreira",
    preferredName: "Thiago",
    gender: "MALE",
    birthDate: "29/05/1985",
    lastVisit: "14/09/2026",
    profession: "Educador físico",
  }),
  fictionalPatient(21, {
    id: "carolina-dias",
    name: "Carolina Dias",
    preferredName: "Carolina",
    gender: "FEMALE",
    birthDate: "01/09/1978",
    lastVisit: "02/09/2026",
    profession: "Administradora",
    maritalStatus: "MARRIED",
    insurance: "Bradesco Dental",
  }),
  fictionalPatient(22, {
    id: "vinicius-lopes",
    name: "Vinícius Lopes",
    preferredName: "Vinícius",
    gender: "MALE",
    birthDate: "17/02/1996",
    lastVisit: null,
    profession: "Programador",
  }),
  fictionalPatient(23, {
    id: "renata-azevedo",
    name: "Renata Azevedo",
    preferredName: "Renata",
    gender: "FEMALE",
    birthDate: "14/04/1970",
    lastVisit: "18/08/2026",
    profession: "Professora",
    maritalStatus: "DIVORCED",
  }),
  fictionalPatient(24, {
    id: "marcos-silva",
    name: "Marcos Silva",
    preferredName: "Marcos",
    gender: "MALE",
    birthDate: "09/08/1965",
    lastVisit: "20/03/2026",
    profession: "Aposentado",
    status: "INACTIVE",
    maritalStatus: "MARRIED",
  }),
  fictionalPatient(25, {
    id: "elisa-martins",
    name: "Elisa Martins",
    preferredName: "Elisa",
    gender: "FEMALE",
    birthDate: "05/12/1997",
    lastVisit: "17/09/2026",
    profession: "Designer",
  }),
  fictionalPatient(26, {
    id: "paulo-cardoso",
    name: "Paulo Cardoso",
    preferredName: "Paulo",
    gender: "MALE",
    birthDate: "28/10/1982",
    lastVisit: "19/08/2026",
    profession: "Contador",
    maritalStatus: "MARRIED",
    insurance: "Unimed",
  }),
  fictionalPatient(27, {
    id: "tatiana-gomes",
    name: "Tatiana Gomes",
    preferredName: "Tatiana",
    gender: "FEMALE",
    birthDate: "13/01/1989",
    lastVisit: "02/05/2026",
    profession: "Fisioterapeuta",
    status: "INACTIVE",
  }),
  fictionalPatient(28, {
    id: "roberto-farias",
    name: "Roberto Farias",
    preferredName: "Roberto",
    gender: "MALE",
    birthDate: "03/09/1971",
    lastVisit: "12/09/2026",
    profession: "Corretor",
    maritalStatus: "MARRIED",
  }),
  fictionalPatient(29, {
    id: "nathalia-pinto",
    name: "Nathália Pinto",
    preferredName: "Nathália",
    gender: "FEMALE",
    birthDate: "26/09/2000",
    lastVisit: null,
    profession: "Estudante",
  }),
];

const ACTIVE_PATIENTS = DEMO_PATIENTS.filter((patient) => patient.status === "ACTIVE");

function statusFor(weekOffset: number, day: number, time: string): AppointmentStatus {
  if (weekOffset < 0) return time === "16:00" && day === 5 ? "NO_SHOW" : "COMPLETED";
  if (weekOffset > 0) return time === "08:00" ? "CONFIRMED" : "SCHEDULED";
  if (day === 1) {
    if (time <= "09:00") return "COMPLETED";
    if (time === "10:00") return "IN_PROGRESS";
    if (time === "11:00") return "WAITING";
    if (time <= "14:00") return "CONFIRMED";
    return "SCHEDULED";
  }
  if (day <= 2) return time < "12:00" ? "COMPLETED" : "CONFIRMED";
  return time === "08:00" ? "CONFIRMED" : "SCHEDULED";
}

/** Cada item ocupa uma linha de 30 minutos. `pair` coloca dois pacientes no mesmo horário, lado a lado. */
const HALF_HOUR_DAYS: Record<number, { time: string; pair?: boolean }[]> = {
  1: [
    { time: "10:30", pair: true },
    { time: "11:00" },
    { time: "11:30" },
    { time: "13:00" },
    { time: "13:30", pair: true },
    { time: "14:00" },
    { time: "14:30" },
    { time: "15:00" },
    { time: "15:30", pair: true },
    { time: "16:00" },
    { time: "16:30" },
    { time: "17:00" },
    { time: "17:30" },
  ],
  2: [
    { time: "13:30" },
    { time: "15:30" },
    { time: "16:00" },
    { time: "16:30" },
    { time: "17:00" },
    { time: "17:30" },
    { time: "18:00" },
  ],
  3: [
    { time: "13:30" },
    { time: "14:00" },
    { time: "14:30" },
    { time: "15:30" },
    { time: "16:00" },
    { time: "16:30" },
  ],
  4: [],
  5: [
    { time: "10:00", pair: true },
    { time: "10:30", pair: true },
    { time: "11:00" },
    { time: "13:00" },
    { time: "13:30", pair: true },
    { time: "14:00", pair: true },
    { time: "14:30" },
    { time: "15:30", pair: true },
    { time: "16:00", pair: true },
    { time: "16:30", pair: true },
    { time: "17:00", pair: true },
    { time: "17:30", pair: true },
    { time: "18:00", pair: true },
    { time: "18:30" },
  ],
};

function buildWeek(weekOffset: number, patientCursor: number) {
  const appointments: DemoAppointment[] = [];
  let cursor = patientCursor;
  let stamp = 0;
  for (let day = 1; day <= 5; day += 1) {
    for (const slot of HALF_HOUR_DAYS[day] ?? []) {
      const count = slot.pair ? 2 : 1;
      for (let index = 0; index < count; index += 1) {
        const patient = ACTIVE_PATIENTS[cursor % ACTIVE_PATIENTS.length];
        cursor += 1;
        const professional = PROFESSIONALS[day - 1];
        stamp += 1;
        appointments.push({
          id: `apt-w${weekOffset}-d${day}-${slot.time.replace(":", "")}${index ? "-b" : ""}`,
          patientId: patient.id,
          patientName: patient.name,
          time: slot.time,
          procedure: PROCEDURES[(day + stamp + weekOffset + 8) % PROCEDURES.length],
          professionalId: professional.id,
          professionalName: professional.name,
          status: statusFor(weekOffset, day, slot.time),
          day,
          start: slotStart(slot.time),
          span: day === 1 && slot.time === "11:00" && index === 0 ? 4
            : day === 1 && slot.time === "11:30" ? 1
              : day === 2 && slot.time === "13:30" ? 3
                : day === 5 && slot.time === "10:00" ? 3
                  : 1,
          weekOffset,
        });
      }
    }
  }
  return { appointments, nextCursor: cursor };
}

const previous = buildWeek(-1, 0);
const current = buildWeek(0, previous.nextCursor);
const upcoming = buildWeek(1, current.nextCursor);

export const DEMO_APPOINTMENTS: DemoAppointment[] = [
  ...previous.appointments,
  ...current.appointments,
  ...upcoming.appointments,
];

const weekZero = DEMO_APPOINTMENTS.filter((item) => item.weekOffset === 0);

export const DEMO_AGENDA_DAYS = [1, 2, 3, 4, 5].map((day) => {
  const labels = ["seg, 14/09", "ter, 15/09", "qua, 16/09", "qui, 17/09", "sex, 18/09"];
  return {
    label: labels[day - 1],
    count: weekZero.filter((item) => item.day === day).length,
  };
});

export const DEMO_WEEK_COUNTS = [
  { label: "Seg", date: 14, count: weekZero.filter((item) => item.day === 1 && item.status !== "CANCELED").length },
  { label: "Ter", date: 15, count: weekZero.filter((item) => item.day === 2 && item.status !== "CANCELED").length },
  { label: "Qua", date: 16, count: weekZero.filter((item) => item.day === 3 && item.status !== "CANCELED").length },
  { label: "Qui", date: 17, count: weekZero.filter((item) => item.day === 4 && item.status !== "CANCELED").length },
  { label: "Sex", date: 18, count: weekZero.filter((item) => item.day === 5 && item.status !== "CANCELED").length },
  { label: "Sáb", date: 19, count: 0 },
  { label: "Dom", date: 20, count: 0 },
];

export const DEMO_KPIS = {
  patients: DEMO_PATIENTS.length,
  patientsThisMonth: DEMO_PATIENTS.filter((patient) => patient.lastVisit?.includes("/09/2026") || !patient.lastVisit)
    .length,
  appointmentsToday: weekZero.filter((item) => item.day === 1 && item.status !== "CANCELED").length,
  openBudgets: 6,
  monthlyReceived: 89640,
  patientsInactive: DEMO_PATIENTS.filter((patient) => patient.status === "INACTIVE").length,
  birthdaysThisMonth: DEMO_PATIENTS.filter((patient) => /\/09\//.test(patient.birthDate)).length,
};

export const DEMO_MONTHLY_SERIES = [
  { month: "abr", received: 61200 },
  { month: "mai", received: 68400 },
  { month: "jun", received: 65800 },
  { month: "jul", received: 74200 },
  { month: "ago", received: 80100 },
  { month: "set", received: 89640 },
];

export const DEMO_TOP_PROCEDURES = [
  { name: "Restauração em resina", count: 42 },
  { name: "Profilaxia", count: 36 },
  { name: "Tratamento endodôntico", count: 19 },
  { name: "Clareamento", count: 14 },
];

export const DEMO_FINANCE = {
  total: 148920,
  received: 89640,
  open: 47280,
  overdue: 12000,
};

function budget(
  code: string,
  patient: DemoPatient,
  date: string,
  status: DemoBudget["status"],
  title: string,
  items: DemoBudget["items"],
): DemoBudget {
  return {
    id: code.toLowerCase(),
    code,
    patientId: patient.id,
    patientName: patient.name,
    date,
    value: items.reduce((sum, item) => sum + item.value, 0),
    status,
    title,
    items,
  };
}

function patientById(id: string): DemoPatient {
  const found = DEMO_PATIENTS.find((patient) => patient.id === id);
  if (!found) throw new Error(`Paciente fictício ausente: ${id}`);
  return found;
}

export const DEMO_BUDGETS: DemoBudget[] = [
  budget("ORC-0148", patientById("andre-barbosa"), "16/09/2026", "SENT", "Reabilitação superior", [
    { procedure: "Implante", teeth: "16", value: 3200 },
    { procedure: "Coroa metalocerâmica", teeth: "16", value: 2150 },
  ]),
  budget("ORC-0147", patientById("mariana-castro"), "15/09/2026", "APPROVED", "Clareamento e restaurações", [
    { procedure: "Clareamento", teeth: "11–21", value: 1700 },
    { procedure: "Restauração em resina", teeth: "15 (O)", value: 680 },
  ]),
  budget("ORC-0146", patientById("lucas-almeida"), "14/09/2026", "PARTIALLY_APPROVED", "Endodontia", [
    { procedure: "Tratamento endodôntico", teeth: "26 (OM)", value: 1450 },
    { procedure: "Coroa metalocerâmica", teeth: "26 (OL)", value: 2150 },
  ]),
  budget("ORC-0145", patientById("juliana-ramos"), "13/09/2026", "SENT", "Ortodontia", [
    { procedure: "Aparelho fixo", teeth: "—", value: 4800 },
  ]),
  budget("ORC-0144", patientById("sofia-andrade"), "12/09/2026", "APPROVED", "Profilaxia e flúor", [
    { procedure: "Profilaxia", teeth: "—", value: 280 },
    { procedure: "Aplicação de flúor", teeth: "—", value: 120 },
  ]),
  budget("ORC-0143", patientById("bruno-ferreira"), "11/09/2026", "DRAFT", "Prótese", [
    { procedure: "Prótese parcial", teeth: "36–37", value: 2900 },
  ]),
  budget("ORC-0142", patientById("carlos-mendes"), "12/09/2026", "APPROVED", "Reabilitação", [
    { procedure: "Restauração em resina", teeth: "16 (OD)", value: 680 },
    { procedure: "Tratamento endodôntico", teeth: "26 (OM)", value: 1450 },
    { procedure: "Coroa metalocerâmica", teeth: "36 (OL)", value: 2150 },
  ]),
  budget("ORC-0141", patientById("fernanda-souza"), "10/09/2026", "SENT", "Avaliação e clareamento", [
    { procedure: "Avaliação", teeth: "—", value: 250 },
    { procedure: "Clareamento", teeth: "11–21", value: 1700 },
  ]),
  budget("ORC-0140", patientById("helena-duarte"), "08/09/2026", "PARTIALLY_APPROVED", "Endodontia", [
    { procedure: "Tratamento endodôntico", teeth: "46 (O)", value: 1450 },
    { procedure: "Coroa metalocerâmica", teeth: "46 (OL)", value: 2150 },
  ]),
  budget("ORC-0139", patientById("beatriz-nogueira"), "05/09/2026", "DRAFT", "Profilaxia", [
    { procedure: "Profilaxia", teeth: "—", value: 880 },
  ]),
  budget("ORC-0138", patientById("carolina-dias"), "04/09/2026", "REJECTED", "Implantes", [
    { procedure: "Implante", teeth: "46", value: 3200 },
  ]),
  budget("ORC-0137", patientById("pedro-lima"), "02/09/2026", "COMPLETED", "Extração e prótese", [
    { procedure: "Extração", teeth: "38", value: 450 },
    { procedure: "Prótese", teeth: "38", value: 1800 },
  ]),
];

export const DEMO_INSTALLMENTS: DemoInstallment[] = [
  {
    id: "ins-1",
    patientId: "carlos-mendes",
    patientName: "Carlos Mendes",
    description: "ORC-0142 · Reabilitação",
    part: "2/6",
    due: "20/09/2026",
    value: 713,
    method: "PIX",
    status: "PAID",
  },
  {
    id: "ins-2",
    patientId: "fernanda-souza",
    patientName: "Fernanda Souza",
    description: "ORC-0141 · Avaliação",
    part: "1/3",
    due: "25/09/2026",
    value: 650,
    method: "CARD_CREDIT",
    status: "OPEN",
  },
  {
    id: "ins-3",
    patientId: "helena-duarte",
    patientName: "Helena Duarte",
    description: "ORC-0140 · Endodontia",
    part: "3/8",
    due: "02/09/2026",
    value: 955,
    method: "BOLETO",
    status: "OVERDUE",
  },
  {
    id: "ins-4",
    patientId: "beatriz-nogueira",
    patientName: "Beatriz Nogueira",
    description: "ORC-0139 · Profilaxia",
    part: "1/1",
    due: "28/09/2026",
    value: 880,
    method: "CARD_DEBIT",
    status: "OPEN",
  },
  {
    id: "ins-5",
    patientId: "mariana-castro",
    patientName: "Mariana Castro",
    description: "ORC-0147 · Clareamento",
    part: "1/2",
    due: "18/09/2026",
    value: 1190,
    method: "PIX",
    status: "PAID",
  },
  {
    id: "ins-6",
    patientId: "lucas-almeida",
    patientName: "Lucas Almeida",
    description: "ORC-0146 · Endodontia",
    part: "1/4",
    due: "22/09/2026",
    value: 900,
    method: "CARD_CREDIT",
    status: "OPEN",
  },
  {
    id: "ins-7",
    patientId: "andre-barbosa",
    patientName: "André Barbosa",
    description: "ORC-0148 · Reabilitação",
    part: "1/5",
    due: "10/09/2026",
    value: 1070,
    method: "BOLETO",
    status: "OVERDUE",
  },
  {
    id: "ins-8",
    patientId: "juliana-ramos",
    patientName: "Juliana Ramos",
    description: "ORC-0145 · Ortodontia",
    part: "1/12",
    due: "30/09/2026",
    value: 400,
    method: null,
    status: "OPEN",
  },
  {
    id: "ins-9",
    patientId: "sofia-andrade",
    patientName: "Sofia Andrade",
    description: "ORC-0144 · Profilaxia",
    part: "1/1",
    due: "12/09/2026",
    value: 400,
    method: "PIX",
    status: "PAID",
  },
  {
    id: "ins-10",
    patientId: "pedro-lima",
    patientName: "Pedro Lima",
    description: "ORC-0137 · Extração",
    part: "2/2",
    due: "15/09/2026",
    value: 1125,
    method: "CARD_DEBIT",
    status: "PAID",
  },
  {
    id: "ins-11",
    patientId: "bruno-ferreira",
    patientName: "Bruno Ferreira",
    description: "ORC-0143 · Prótese",
    part: "1/3",
    due: "05/09/2026",
    value: 966,
    method: "BOLETO",
    status: "OVERDUE",
  },
  {
    id: "ins-12",
    patientId: "carolina-dias",
    patientName: "Carolina Dias",
    description: "ORC-0138 · Implantes",
    part: "1/1",
    due: "08/09/2026",
    value: 3200,
    method: null,
    status: "OPEN",
  },
];

function plan(
  id: string,
  patient: DemoPatient,
  professionalName: string,
  name: string,
  items: DemoTreatment["items"],
): DemoTreatment {
  const done = items.filter((item) => item.status === "COMPLETED").length;
  return {
    id,
    patientId: patient.id,
    patientName: patient.name,
    professionalName,
    name,
    status: done === items.length ? "COMPLETED" : "ACTIVE",
    done,
    total: items.length,
    items,
  };
}

export const DEMO_TREATMENTS: DemoTreatment[] = [
  plan("plan-carlos", patientById("carlos-mendes"), "Dra. Marina Oliveira", "Reabilitação oral", [
    { procedure: "Restauração em resina", teeth: "16 (OD)", status: "COMPLETED" },
    { procedure: "Tratamento endodôntico", teeth: "26 (OM)", status: "IN_PROGRESS" },
    { procedure: "Coroa metalocerâmica", teeth: "36 (OL)", status: "SCHEDULED" },
    { procedure: "Profilaxia", teeth: "46 (O)", status: "PLANNED" },
  ]),
  plan("plan-fernanda", patientById("fernanda-souza"), "Dr. Thiago Amaral", "Clareamento e avaliação", [
    { procedure: "Avaliação", teeth: "—", status: "COMPLETED" },
    { procedure: "Clareamento", teeth: "11–21", status: "PLANNED" },
  ]),
  plan("plan-lucas", patientById("lucas-almeida"), "Dra. Marina Oliveira", "Endodontia 26", [
    { procedure: "Tratamento endodôntico", teeth: "26 (OM)", status: "IN_PROGRESS" },
    { procedure: "Coroa metalocerâmica", teeth: "26 (OL)", status: "PLANNED" },
  ]),
  plan("plan-mariana", patientById("mariana-castro"), "Dr. Thiago Amaral", "Estética do sorriso", [
    { procedure: "Clareamento", teeth: "11–21", status: "SCHEDULED" },
    { procedure: "Restauração em resina", teeth: "15 (O)", status: "PLANNED" },
  ]),
  plan("plan-juliana", patientById("juliana-ramos"), "Dra. Marina Oliveira", "Ortodontia", [
    { procedure: "Documentação", teeth: "—", status: "COMPLETED" },
    { procedure: "Aparelho fixo", teeth: "—", status: "IN_PROGRESS" },
    { procedure: "Manutenção mensal", teeth: "—", status: "SCHEDULED" },
  ]),
  plan("plan-andre", patientById("andre-barbosa"), "Dr. Thiago Amaral", "Implante 16", [
    { procedure: "Avaliação", teeth: "16", status: "COMPLETED" },
    { procedure: "Implante", teeth: "16", status: "PLANNED" },
  ]),
  plan("plan-sofia", patientById("sofia-andrade"), "Dra. Marina Oliveira", "Prevenção", [
    { procedure: "Profilaxia", teeth: "—", status: "COMPLETED" },
    { procedure: "Aplicação de flúor", teeth: "—", status: "COMPLETED" },
  ]),
  plan("plan-pedro", patientById("pedro-lima"), "Dr. Thiago Amaral", "Extração 38", [
    { procedure: "Extração", teeth: "38", status: "COMPLETED" },
    { procedure: "Prótese", teeth: "38", status: "COMPLETED" },
  ]),
];

export const DEMO_ALERTS = [
  {
    id: "alert-1",
    title: "Consulta na espera",
    description: `${weekZero.find((item) => item.status === "WAITING")?.patientName ?? "Helena Duarte"} · ${weekZero.find((item) => item.status === "WAITING")?.procedure ?? "Canal"} · ${weekZero.find((item) => item.status === "WAITING")?.time ?? "11:00"}`,
    href: "/demonstracao/agenda",
  },
  {
    id: "alert-2",
    title: "Parcelas atrasadas",
    description: "Helena Duarte, André Barbosa e Bruno Ferreira",
    href: "/demonstracao/financeiro",
  },
  {
    id: "alert-3",
    title: "Agenda lotada",
    description: `${weekZero.filter((item) => item.day === 1 && item.status !== "CANCELED").length} consultas hoje · ${weekZero.length} nesta semana`,
    href: "/demonstracao/agenda",
  },
  {
    id: "alert-4",
    title: "Aniversariantes do mês",
    description: "Mariana Castro, Camila Freitas, Bruno Ferreira e mais",
    href: "/demonstracao/pacientes",
  },
];

export const DEMO_NOTES: DemoNote[] = [
  {
    id: "note-1",
    patientId: "carlos-mendes",
    at: "02/09/2026 · 10:12",
    author: "Dra. Marina Oliveira",
    body: "Retorno para avaliação da restauração no dente 16. Paciente relatou sensibilidade leve ao frio.",
  },
  {
    id: "note-2",
    patientId: "helena-duarte",
    at: "19/08/2026 · 14:40",
    author: "Dra. Marina Oliveira",
    body: "Canal do 46 em andamento. Orientada sobre medicação e retorno em 15 dias.",
  },
  {
    id: "note-3",
    patientId: "lucas-almeida",
    at: "10/09/2026 · 09:20",
    author: "Dr. Thiago Amaral",
    body: "Dor espontânea no 26. Indicado tratamento endodôntico e coroa.",
  },
  {
    id: "note-4",
    patientId: "mariana-castro",
    at: "12/09/2026 · 11:05",
    author: "Dra. Marina Oliveira",
    body: "Interessada em clareamento. Enviado orçamento e fotos iniciais.",
  },
  {
    id: "note-5",
    patientId: "juliana-ramos",
    at: "05/09/2026 · 16:10",
    author: "Dra. Marina Oliveira",
    body: "Manutenção ortodôntica. Elásticos superiores trocados.",
  },
  {
    id: "note-6",
    patientId: "andre-barbosa",
    at: "09/09/2026 · 08:50",
    author: "Dr. Thiago Amaral",
    body: "Avaliação para implante no 16. Tomografia solicitada.",
  },
];

export const DEMO_HISTORY: DemoHistoryItem[] = [
  { id: "h1", patientId: "carlos-mendes", at: "12/09/2026", title: "Orçamento criado", detail: "ORC-0142 · Reabilitação" },
  { id: "h2", patientId: "carlos-mendes", at: "02/09/2026", title: "Consulta finalizada", detail: "Restauração · Dra. Marina Oliveira" },
  { id: "h3", patientId: "carlos-mendes", at: "15/08/2026", title: "Plano de tratamento", detail: "Reabilitação oral" },
  { id: "h4", patientId: "helena-duarte", at: "08/09/2026", title: "Orçamento criado", detail: "ORC-0140 · Endodontia" },
  { id: "h5", patientId: "lucas-almeida", at: "14/09/2026", title: "Orçamento criado", detail: "ORC-0146 · Endodontia" },
  { id: "h6", patientId: "mariana-castro", at: "15/09/2026", title: "Orçamento aprovado", detail: "ORC-0147 · Clareamento" },
  { id: "h7", patientId: "sofia-andrade", at: "13/09/2026", title: "Consulta finalizada", detail: "Profilaxia · Dra. Marina Oliveira" },
  { id: "h8", patientId: "pedro-lima", at: "02/09/2026", title: "Tratamento concluído", detail: "Extração e prótese" },
  { id: "h9", patientId: "juliana-ramos", at: "13/09/2026", title: "Orçamento enviado", detail: "ORC-0145 · Ortodontia" },
  { id: "h10", patientId: "andre-barbosa", at: "16/09/2026", title: "Orçamento enviado", detail: "ORC-0148 · Reabilitação" },
];

export const DEMO_DOCUMENTS: DemoFileItem[] = [
  {
    id: "doc-1",
    patientId: "carlos-mendes",
    name: "Termo de consentimento (demonstração).pdf",
    at: "02/09/2026",
    body: "Termo de consentimento informado — documento fictício da Clínica Demo Odonto para Carlos Mendes.",
  },
  {
    id: "doc-2",
    patientId: "carlos-mendes",
    name: "Pedido de exame (demonstração).pdf",
    at: "15/08/2026",
    body: "Pedido de radiografia periapical do dente 16 — documento fictício para demonstração.",
  },
  {
    id: "doc-3",
    patientId: "andre-barbosa",
    name: "Pedido de tomografia (demonstração).pdf",
    at: "09/09/2026",
    body: "Pedido de tomografia do dente 16 — documento fictício para demonstração.",
  },
  {
    id: "doc-4",
    patientId: "juliana-ramos",
    name: "Contrato ortodôntico (demonstração).pdf",
    at: "05/09/2026",
    body: "Contrato de tratamento ortodôntico — documento fictício para demonstração.",
  },
];

export const DEMO_EXAMS: DemoFileItem[] = [
  {
    id: "ex-1",
    patientId: "carlos-mendes",
    name: "Radiografia periapical 16 (demonstração)",
    at: "15/08/2026",
    body: "Imagem demonstrativa. Neste ambiente o exame abre como pré-visualização textual, sem arquivo real.",
  },
  {
    id: "ex-2",
    patientId: "helena-duarte",
    name: "Radiografia periapical 46 (demonstração)",
    at: "19/08/2026",
    body: "Imagem demonstrativa do dente 46 — sem arquivo real.",
  },
  {
    id: "ex-3",
    patientId: "lucas-almeida",
    name: "Radiografia periapical 26 (demonstração)",
    at: "10/09/2026",
    body: "Imagem demonstrativa do dente 26 — sem arquivo real.",
  },
];

export const DEMO_RECEIPTS: DemoReceipt[] = [
  { id: "rec-1", patientId: "carlos-mendes", number: "REC-0108", patientName: "Carlos Mendes", value: 713, at: "20/09/2026" },
  { id: "rec-2", patientId: "mariana-castro", number: "REC-0109", patientName: "Mariana Castro", value: 1190, at: "18/09/2026" },
  { id: "rec-3", patientId: "sofia-andrade", number: "REC-0110", patientName: "Sofia Andrade", value: 400, at: "12/09/2026" },
  { id: "rec-4", patientId: "pedro-lima", number: "REC-0111", patientName: "Pedro Lima", value: 1125, at: "15/09/2026" },
];

export const SEEDED_PATIENT_IDS = DEMO_PATIENTS.map((patient) => patient.id);
