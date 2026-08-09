import { requireRole } from "@/lib/auth/require-role";
import { RoleDashboardPlaceholder } from "@/components/role-dashboard-placeholder";

export default async function SupervisorPage() {
  const { profile } = await requireRole(["supervisor"]);
  return (
    <RoleDashboardPlaceholder
      portalName="Dashboard Supervisor"
      profile={profile}
    />
  );
}
