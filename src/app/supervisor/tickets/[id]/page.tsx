import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TicketStatusBadge } from "@/components/tickets/status-badge";
import { StatusUpdateForm } from "@/components/tickets/status-update-form";
import { AssigneeForm } from "@/components/tickets/assignee-form";
import { ReplyForm } from "@/components/tickets/reply-form";
import { TicketTimeline, type TimelineMessage } from "@/components/tickets/ticket-timeline";
import { Separator } from "@/components/ui/separator";

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export default async function SupervisorTicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: ticket } = await supabase
    .from("tickets")
    .select(
      "id, subject, description, status, agent_id, created_at, categories(name), customer:profiles!tickets_customer_id_fkey(full_name)",
    )
    .eq("id", id)
    .single<{
      id: string;
      subject: string;
      description: string;
      status: string;
      agent_id: string | null;
      created_at: string;
      categories: { name: string } | null;
      customer: { full_name: string | null } | null;
    }>();

  if (!ticket) {
    notFound();
  }

  const { data: agents } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("role", "agent")
    .order("full_name");

  const { data: rawMessages } = await supabase
    .from("ticket_messages")
    .select(
      "id, body, is_internal, sender_id, created_at, sender:profiles!ticket_messages_sender_id_fkey(full_name)",
    )
    .eq("ticket_id", id)
    .order("created_at", { ascending: true })
    .returns<
      {
        id: string;
        body: string;
        is_internal: boolean;
        sender_id: string;
        created_at: string;
        sender: { full_name: string | null } | null;
      }[]
    >();

  const messages: TimelineMessage[] = (rawMessages ?? []).map((message) => ({
    id: message.id,
    body: message.body,
    created_at: message.created_at,
    isInternal: message.is_internal,
    isMine: message.sender_id === user!.id,
    senderLabel:
      message.sender_id === user!.id
        ? "Kamu"
        : (message.sender?.full_name ?? "Pengguna"),
  }));

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-xl font-semibold">{ticket.subject}</h1>
          <TicketStatusBadge status={ticket.status} />
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span>Customer: {ticket.customer?.full_name ?? "-"}</span>
          <span>Kategori: {ticket.categories?.name ?? "-"}</span>
          <span>Dibuat: {dateTimeFormatter.format(new Date(ticket.created_at))}</span>
        </div>
        <p className="whitespace-pre-wrap rounded-lg border bg-card p-4 text-sm">
          {ticket.description}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <p className="text-sm font-medium">Status</p>
          <StatusUpdateForm ticketId={ticket.id} currentStatus={ticket.status} />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium">Assign Agent</p>
          <AssigneeForm
            ticketId={ticket.id}
            agents={agents ?? []}
            currentAgentId={ticket.agent_id}
          />
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <h2 className="font-medium">Percakapan</h2>
        <TicketTimeline messages={messages} />
      </div>

      <Separator />

      <ReplyForm ticketId={ticket.id} allowInternal />
    </div>
  );
}
