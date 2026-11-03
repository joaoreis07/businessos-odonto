import { redirect } from "next/navigation";
import { SettingsView } from "@/modules/settings/components/settings-view";
import { parseWorkingDays } from "@/modules/settings/services/agenda-settings.service";
import { getActorCanAdministerMembers } from "@/modules/settings/services/members.service";
import { getClinicSettings } from "@/modules/settings/services/settings.service";
import { hasPermission } from "@/shared/lib/rbac";
import { requirePermission } from "@/shared/lib/session";

const SETTINGS_TABS = [
  "geral",
  "clinica",
  "agenda",
  "procedimentos",
  "orcamentos",
  "financeiro",
  "equipe",
  "estoque",
  "integracoes",
  "usuarios-permissoes",
  "seguranca",
  "planos",
] as const;

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; checkout?: string }>;
}) {
  const user = await requirePermission("settings:view");
  const { tab, checkout } = await searchParams;
  const company = await getClinicSettings(user.companyId);
  const canManage = hasPermission(user.role, "settings:manage");
  const canAdminMembers = await getActorCanAdministerMembers(user.companyId, user.id);
  const initialTab = SETTINGS_TABS.includes(tab as (typeof SETTINGS_TABS)[number])
    ? (tab as (typeof SETTINGS_TABS)[number])
    : undefined;

  if (initialTab === "usuarios-permissoes" && !canAdminMembers) {
    redirect("/app/settings");
  }

  const settings = company.settings!;

  return (
    <SettingsView
      plan={company.plan}
      subscriptionStatus={company.subscriptionStatus}
      hasStripeCustomer={Boolean(company.stripeCustomerId)}
      canManage={canManage}
      canManageAgenda={hasPermission(user.role, "agenda:manage")}
      canAdminMembers={canAdminMembers}
      actorIsAdmin={user.role === "ADMIN"}
      initialTab={initialTab}
      checkout={checkout ?? null}
      clinic={{
        name: company.name,
        plan: company.plan,
        logo: company.logo,
        phone: company.phone,
        email: company.email,
        cnpj: company.cnpj,
        address: company.address,
        city: company.city,
        state: company.state,
        zipCode: company.zipCode,
        language: settings.language,
        timezone: settings.timezone,
        dateFormat: settings.dateFormat,
        currency: settings.currency,
        notifications: settings.notifications,
      }}
      patientRecallDays={settings.patientRecallDays}
      agendaSettings={{
        agendaStartHour: settings.agendaStartHour,
        agendaEndHour: settings.agendaEndHour,
        workingDays: parseWorkingDays(settings.workingDays),
      }}
    />
  );
}
