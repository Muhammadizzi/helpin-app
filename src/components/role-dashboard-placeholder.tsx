import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logoutAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";

export async function RoleDashboardPlaceholder({
  portalName,
}: {
  portalName: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  return (
    <main className="flex flex-1 flex-col items-start gap-4 p-8">
      <div>
        <h1 className="text-xl font-semibold">
          Halo, {profile?.full_name || user.email}
        </h1>
        <p className="text-sm text-muted-foreground">
          {portalName} (role: {profile?.role})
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
