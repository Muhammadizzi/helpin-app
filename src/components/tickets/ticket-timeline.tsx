import { LockIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type TimelineMessage = {
  id: string;
  body: string;
  created_at: string;
  isInternal: boolean;
  senderLabel: string;
  isMine: boolean;
};

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function TicketTimeline({ messages }: { messages: TimelineMessage[] }) {
  if (messages.length === 0) {
    return <p className="text-sm text-muted-foreground">Belum ada balasan.</p>;
  }

  return (
    <ul className="space-y-3">
      {messages.map((message) => (
        <li
          key={message.id}
          className={cn(
            "rounded-lg border p-3 text-sm",
            message.isInternal
              ? "border-dashed bg-muted"
              : message.isMine
                ? "bg-card"
                : "bg-muted/50",
          )}
        >
          <div className="mb-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5 font-medium text-foreground">
              {message.senderLabel}
              {message.isInternal && (
                <span className="inline-flex items-center gap-1 rounded-full border border-dashed px-1.5 py-0.5 text-[10px] font-normal text-muted-foreground">
                  <LockIcon className="size-3" />
                  Catatan Internal
                </span>
              )}
            </span>
            <span>{dateTimeFormatter.format(new Date(message.created_at))}</span>
          </div>
          <p className="whitespace-pre-wrap">{message.body}</p>
        </li>
      ))}
    </ul>
  );
}
