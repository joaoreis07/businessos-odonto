import type { Role } from "@prisma/client";
import { listPermissions, PERMISSIONS, type Permission } from "./rbac";

export type PermissionModule =
  | "dashboard"
  | "agenda"
  | "patients"
  | "intelligence"
  | "finance"
  | "reports"
  | "settings"
  | "clinical";

const MODULE_LABELS: Record<PermissionModule, string> = {
  dashboard: "Dashboard",
  agenda: "Agenda",
  patients: "Pacientes",
  intelligence: "Central de Inteligência",
  finance: "Financeiro",
  reports: "Relatórios",
  settings: "Configurações",
  clinical: "Clínico",
};

function moduleOf(permission: Permission): PermissionModule {
  const [mod] = permission.split(":");
  if (mod === "odontogram" || mod === "treatments" || mod === "treatment_plans") return "clinical";
  if (mod === "budgets") return "clinical";
  if (mod === "clinical_records" || mod === "anamnesis" || mod === "documents") return "clinical";
  if (mod === "dashboard") return "dashboard";
  if (mod === "agenda") return "agenda";
  if (mod === "patients") return "patients";
  if (mod === "finance") return "finance";
  if (mod === "reports") return "reports";
  if (mod === "settings") return "settings";
  return "settings";
}

function actionLabel(permission: Permission): string {
  const action = permission.split(":")[1] ?? permission;
  const map: Record<string, string> = {
    view: "Visualizar",
    manage: "Gerenciar",
    delete: "Excluir",
    approve: "Aprovar",
    receive: "Receber",
    cancel: "Cancelar",
  };
  return map[action] ?? action;
}

export function buildPermissionMatrix(): {
  modules: PermissionModule[];
  moduleLabels: Record<PermissionModule, string>;
  roles: Role[];
  cells: Record<Role, Record<PermissionModule, string[]>>;
} {
  const modules: PermissionModule[] = [
    "dashboard",
    "agenda",
    "patients",
    "intelligence",
    "clinical",
    "finance",
    "reports",
    "settings",
  ];
  const roles: Role[] = ["ADMIN", "MANAGER", "EMPLOYEE"];
  const cells = Object.fromEntries(
    roles.map((role) => {
      const granted = new Set(listPermissions(role));
      const byMod = Object.fromEntries(
        modules.map((mod) => {
          const actions = PERMISSIONS.filter((p) => moduleOf(p) === mod && granted.has(p)).map(
            actionLabel,
          );
          return [mod, actions];
        }),
      ) as Record<PermissionModule, string[]>;
      return [role, byMod];
    }),
  ) as Record<Role, Record<PermissionModule, string[]>>;

  return { modules, moduleLabels: MODULE_LABELS, roles, cells };
}
