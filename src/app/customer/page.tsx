import { requireRole } from "@/lib/auth/require-role";
import { RoleDashboardPlaceholder } from "@/components/role-dashboard-placeholder";

export default async function CustomerPage() {
  const { profile } = await requireRole(["customer"]);
  return (
    <RoleDashboardPlaceholder portalName="Portal Customer" profile={profile} />
  );
}
