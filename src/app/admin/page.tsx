import { createClient } from "@/lib/supabase/server";
import { RoleFilter } from "@/components/users/role-filter";
import { UserTable, type UserRow } from "@/components/users/user-table";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let query = supabase
    .from("profiles")
    .select("id, full_name, email, role, created_at")
    .order("created_at", { ascending: false });

  if (role) {
    query = query.eq("role", role);
  }

  const { data: users } = await query.returns<UserRow[]>();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Kelola User</h1>
        <p className="text-sm text-muted-foreground">
          Atur role setiap user yang terdaftar.
        </p>
      </div>

      <RoleFilter active={role} />

      <UserTable users={users ?? []} currentUserId={user!.id} />
    </div>
  );
}
