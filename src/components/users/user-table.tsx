import { UsersIcon } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { UserRoleForm } from "@/components/users/user-role-form";

export type UserRow = {
  id: string;
  full_name: string | null;
  email: string;
  role: string;
  created_at: string;
};

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function UserTable({
  users,
  currentUserId,
}: {
  users: UserRow[];
  currentUserId: string;
}) {
  if (users.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center">
        <UsersIcon className="size-8 text-muted-foreground" />
        <p className="font-medium">Tidak ada user dengan role ini</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nama</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead className="text-right">Daftar</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => {
            const isSelf = user.id === currentUserId;
            return (
              <TableRow key={user.id}>
                <TableCell className="font-medium">
                  {user.full_name || "-"}
                  {isSelf && (
                    <span className="ml-2 text-xs text-muted-foreground">(kamu)</span>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">{user.email}</TableCell>
                <TableCell>
                  {isSelf ? (
                    <Badge variant="secondary" className="capitalize">
                      {user.role}
                    </Badge>
                  ) : (
                    <UserRoleForm userId={user.id} currentRole={user.role} />
                  )}
                </TableCell>
                <TableCell className="text-right text-muted-foreground">
                  {dateFormatter.format(new Date(user.created_at))}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
