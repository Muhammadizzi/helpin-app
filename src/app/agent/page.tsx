import { requireRole } from "@/lib/auth/require-role";
import { RoleDashboardPlaceholder } from "@/components/role-dashboard-placeholder";

export default async function AgentPage() {
  const { profile } = await requireRole(["agent"]);
  return (
    <RoleDashboardPlaceholder portalName="Dashboard Agent" profile={profile} />
  );
}
