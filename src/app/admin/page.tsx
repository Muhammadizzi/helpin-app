import { requireRole } from "@/lib/auth/require-role";
import { RoleDashboardPlaceholder } from "@/components/role-dashboard-placeholder";

export default async function AdminPage() {
  const { profile } = await requireRole(["admin"]);
  return (
    <RoleDashboardPlaceholder portalName="Panel Admin" profile={profile} />
  );
}
