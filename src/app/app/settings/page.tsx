import { SettingsView } from "@/modules/settings/components/settings-view";
import { getClinicSettings } from "@/modules/settings/services/settings.service";
import { hasPermission } from "@/shared/lib/rbac";
import { requirePermission } from "@/shared/lib/session";

const SETTINGS_TABS = [
  "geral",
  "usuarios",
  "permissoes",
  "financeiro",
  "agenda",
  "comunicacoes",
  "seguranca",
  "integracoes",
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
  const initialTab = SETTINGS_TABS.includes(tab as (typeof SETTINGS_TABS)[number])
    ? (tab as (typeof SETTINGS_TABS)[number])
    : undefined;

  return (
    <SettingsView
      plan={company.plan}
      subscriptionStatus={company.subscriptionStatus}
      hasStripeCustomer={Boolean(company.stripeCustomerId)}
      canManage={hasPermission(user.role, "settings:manage")}
      canManageAgenda={hasPermission(user.role, "agenda:manage")}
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
        language: company.settings?.language ?? "pt-BR",
        timezone: company.settings?.timezone ?? "America/Sao_Paulo",
        dateFormat: company.settings?.dateFormat ?? "dd/MM/yyyy",
        currency: company.settings?.currency ?? "BRL",
        notifications: company.settings?.notifications ?? true,
      }}
    />
  );
}
