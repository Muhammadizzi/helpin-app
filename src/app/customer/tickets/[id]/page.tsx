import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TicketStatusBadge } from "@/components/tickets/status-badge";
import { ReplyForm } from "@/components/tickets/reply-form";
import { Separator } from "@/components/ui/separator";

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export default async function TicketDetailPage({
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
    .select("id, subject, description, status, created_at, categories(name)")
    .eq("id", id)
    .single<{
      id: string;
      subject: string;
      description: string;
      status: string;
      created_at: string;
      categories: { name: string } | null;
    }>();

  if (!ticket) {
    notFound();
  }

  const { data: messages } = await supabase
    .from("ticket_messages")
    .select("id, body, sender_id, created_at")
    .eq("ticket_id", id)
    .order("created_at", { ascending: true });

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-xl font-semibold">{ticket.subject}</h1>
          <TicketStatusBadge status={ticket.status} />
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span>Kategori: {ticket.categories?.name ?? "-"}</span>
          <span>Dibuat: {dateTimeFormatter.format(new Date(ticket.created_at))}</span>
        </div>
        <p className="whitespace-pre-wrap rounded-lg border bg-card p-4 text-sm">
          {ticket.description}
        </p>
      </div>

      <Separator />

      <div className="space-y-4">
        <h2 className="font-medium">Percakapan</h2>
        {messages && messages.length > 0 ? (
          <ul className="space-y-3">
            {messages.map((message) => {
              const isMine = message.sender_id === user!.id;
              return (
                <li
                  key={message.id}
                  className={`rounded-lg border p-3 text-sm ${
                    isMine ? "bg-card" : "bg-muted/50"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">
                      {isMine ? "Kamu" : "Tim Support"}
                    </span>
                    <span>{dateTimeFormatter.format(new Date(message.created_at))}</span>
                  </div>
                  <p className="whitespace-pre-wrap">{message.body}</p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">Belum ada balasan.</p>
        )}
      </div>

      <Separator />

      <ReplyForm ticketId={ticket.id} />
    </div>
  );
}
