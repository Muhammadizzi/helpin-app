import { createClient } from "@/lib/supabase/server";
import { StatusFilter } from "@/components/tickets/status-filter";
import { TicketTable, type TicketRow } from "@/components/tickets/ticket-table";

export default async function AgentTicketsPage({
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
    .select(
      "id, subject, status, created_at, categories(name), customer:profiles!tickets_customer_id_fkey(full_name)",
    )
    .eq("agent_id", user!.id)
    .order("created_at", { ascending: false });

  if (status) {
    query = query.eq("status", status);
  }

  const { data: tickets } = await query.returns<TicketRow[]>();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Tiket Saya</h1>
        <p className="text-sm text-muted-foreground">
          Tiket yang di-assign ke kamu untuk ditangani.
        </p>
      </div>

      <StatusFilter active={status} basePath="/agent" />

      <TicketTable
        tickets={tickets ?? []}
        basePath="/agent"
        showCustomerColumn
        showCreateCta={false}
        emptyMessage="Tiket yang di-assign ke kamu akan muncul di sini."
      />
    </div>
  );
}
