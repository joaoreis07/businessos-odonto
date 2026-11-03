import { AgendaView } from "@/modules/agenda/components/agenda-view";
import { hasPermission } from "@/shared/lib/rbac";
import { requirePermission } from "@/shared/lib/session";

export default async function AgendaPage() {
  const user = await requirePermission("agenda:view");
  const canManage = hasPermission(user.role, "agenda:manage");

  return (
    <div className="bos-agenda-chrome flex min-h-0 min-w-0 flex-1 flex-col">
      <AgendaView canManage={canManage} canViewFinance={hasPermission(user.role, "finance:view")} />
    </div>
  );
}
