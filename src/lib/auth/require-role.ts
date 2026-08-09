import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { roleHomePath, type Role } from "@/lib/auth/roles";

type Profile = {
  full_name: string | null;
  role: Role;
};

// Guard untuk Server Component halaman per-role (/customer, /agent, dst).
// - Belum login -> /login
// - Login tapi role tidak termasuk allowedRoles -> dilempar ke dashboard rolenya sendiri
export async function requireRole(allowedRoles: Role[]) {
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

  if (!profile || !allowedRoles.includes(profile.role as Role)) {
    redirect(roleHomePath(profile?.role));
  }

  return { user, profile: profile as Profile };
}
