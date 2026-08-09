import Link from "next/link";
import { InboxIcon } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { buttonVariants } from "@/components/ui/button";
import { TicketStatusBadge } from "@/components/tickets/status-badge";

export type TicketRow = {
  id: string;
  subject: string;
  status: string;
  created_at: string;
  categories: { name: string } | null;
  customer?: { full_name: string | null } | null;
  agent?: { full_name: string | null } | null;
};

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function TicketTable({
  tickets,
  basePath = "/customer",
  showCustomerColumn = false,
  showAgentColumn = false,
  showCreateCta = true,
  emptyMessage = "Tiket yang kamu buat akan muncul di sini.",
}: {
  tickets: TicketRow[];
  basePath?: string;
  showCustomerColumn?: boolean;
  showAgentColumn?: boolean;
  showCreateCta?: boolean;
  emptyMessage?: string;
}) {
  if (tickets.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center">
        <InboxIcon className="size-8 text-muted-foreground" />
        <div>
          <p className="font-medium">Belum ada tiket</p>
          <p className="text-sm text-muted-foreground">{emptyMessage}</p>
        </div>
        {showCreateCta && (
          <Link href={`${basePath}/tickets/new`} className={buttonVariants()}>
            Buat Tiket
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Subjek</TableHead>
            {showCustomerColumn && <TableHead>Customer</TableHead>}
            {showAgentColumn && <TableHead>Agent</TableHead>}
            <TableHead>Kategori</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Dibuat</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tickets.map((ticket) => (
            <TableRow key={ticket.id}>
              <TableCell className="font-medium">
                <Link
                  href={`${basePath}/tickets/${ticket.id}`}
                  className="block underline-offset-4 outline-none hover:underline focus-visible:underline"
                >
                  {ticket.subject}
                </Link>
              </TableCell>
              {showCustomerColumn && (
                <TableCell className="text-muted-foreground">
                  {ticket.customer?.full_name ?? "-"}
                </TableCell>
              )}
              {showAgentColumn && (
                <TableCell className="text-muted-foreground">
                  {ticket.agent?.full_name ?? "Belum di-assign"}
                </TableCell>
              )}
              <TableCell className="text-muted-foreground">
                {ticket.categories?.name ?? "-"}
              </TableCell>
              <TableCell>
                <TicketStatusBadge status={ticket.status} />
              </TableCell>
              <TableCell className="text-right text-muted-foreground">
                {dateFormatter.format(new Date(ticket.created_at))}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
