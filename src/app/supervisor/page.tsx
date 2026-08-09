import { createClient } from "@/lib/supabase/server";
import { StatusFilter } from "@/components/tickets/status-filter";
import { TicketTable, type TicketRow } from "@/components/tickets/ticket-table";

export default async function SupervisorTicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("tickets")
    .select(
      "id, subject, status, created_at, categories(name), customer:profiles!tickets_customer_id_fkey(full_name), agent:profiles!tickets_agent_id_fkey(full_name)",
    )
    .order("created_at", { ascending: false });

  if (status) {
    query = query.eq("status", status);
  }

  const { data: tickets } = await query.returns<TicketRow[]>();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Semua Tiket</h1>
        <p className="text-sm text-muted-foreground">
          Pantau seluruh tiket dan assign ke agent yang sesuai.
        </p>
      </div>

      <StatusFilter active={status} basePath="/supervisor" />

      <TicketTable
        tickets={tickets ?? []}
        basePath="/supervisor"
        showCustomerColumn
        showAgentColumn
        showCreateCta={false}
        emptyMessage="Belum ada tiket yang masuk."
      />
    </div>
  );
}
