"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { updateUserRoleSchema } from "@/lib/validations/user";

export type UserFormState = { error: string } | undefined;

export async function updateUserRoleAction(
  _prevState: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  const parsed = updateUserRoleSchema.safeParse({
    userId: formData.get("userId"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Guard di UI sudah mencegah admin mengubah role dirinya sendiri
  // (lihat AdminUsersPage), ini lapisan kedua di server.
  if (parsed.data.userId === user.id) {
    return { error: "Tidak bisa mengubah role akun sendiri." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ role: parsed.data.role })
    .eq("id", parsed.data.userId);

  if (error) {
    return { error: "Gagal mengubah role. Coba lagi." };
  }

  revalidatePath("/admin");
  return undefined;
}
