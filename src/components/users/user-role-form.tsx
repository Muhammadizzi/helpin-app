"use client";

import { useActionState } from "react";
import { updateUserRoleAction, type UserFormState } from "@/lib/actions/users";
import { ROLES } from "@/lib/auth/roles";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function UserRoleForm({
  userId,
  currentRole,
}: {
  userId: string;
  currentRole: string;
}) {
  const [state, formAction, pending] = useActionState<UserFormState, FormData>(
    updateUserRoleAction,
    undefined,
  );

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="userId" value={userId} />
      {/* key={currentRole}: remount bersih tiap currentRole berubah,
          pola yang sama seperti StatusUpdateForm/AssigneeForm. */}
      <Select key={currentRole} name="role" defaultValue={currentRole} required>
        <SelectTrigger className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ROLES.map((role) => (
            <SelectItem key={role} value={role} className="capitalize">
              {role}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button type="submit" variant="secondary" size="sm" disabled={pending}>
        {pending ? "Menyimpan..." : "Ubah Role"}
      </Button>
      {state?.error && (
        <p role="alert" className="w-full text-xs text-red-600">
          {state.error}
        </p>
      )}
    </form>
  );
}
