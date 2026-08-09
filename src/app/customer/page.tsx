import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { buttonVariants } from "@/components/ui/button";
import { StatusFilter } from "@/components/tickets/status-filter";
import { TicketTable, type TicketRow } from "@/components/tickets/ticket-table";

export default async function CustomerTicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let query = supabase
    .from("tickets")
    .select("id, subject, status, created_at, categories(name)")
    .eq("customer_id", user!.id)
    .order("created_at", { ascending: false });

  if (status) {
    query = query.eq("status", status);
  }

  const { data: tickets } = await query.returns<TicketRow[]>();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Tiket Saya</h1>
          <p className="text-sm text-muted-foreground">
            Daftar tiket dukungan yang pernah kamu buat.
          </p>
        </div>
        <Link href="/customer/tickets/new" className={buttonVariants()}>
          <PlusIcon />
          Buat Tiket
        </Link>
      </div>

      <StatusFilter active={status} />

      <TicketTable tickets={tickets ?? []} />
    </div>
  );
}
