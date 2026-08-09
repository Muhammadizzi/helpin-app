import { logoutAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import type { Role } from "@/lib/auth/roles";

export function RoleDashboardPlaceholder({
  portalName,
  profile,
}: {
  portalName: string;
  profile: { full_name: string | null; role: Role };
}) {
  return (
    <main className="flex flex-1 flex-col items-start gap-4 p-8">
      <div>
        <h1 className="text-xl font-semibold">
          Halo, {profile.full_name || "Pengguna"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {portalName} (role: {profile.role})
        </p>
      </div>
      <form action={logoutAction}>
        <Button type="submit" variant="outline">
          Keluar
        </Button>
      </form>
    </main>
  );
}
