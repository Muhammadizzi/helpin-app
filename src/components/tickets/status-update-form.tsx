"use client";

import { useActionState } from "react";
import { updateTicketStatusAction, type TicketFormState } from "@/lib/actions/tickets";
import { TICKET_STATUSES } from "@/lib/validations/ticket";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function StatusUpdateForm({
  ticketId,
  currentStatus,
}: {
  ticketId: string;
  currentStatus: string;
}) {
  const [state, formAction, pending] = useActionState<TicketFormState, FormData>(
    updateTicketStatusAction,
    undefined,
  );

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="ticketId" value={ticketId} />
      <div className="space-y-1">
        <Select name="status" defaultValue={currentStatus} required>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TICKET_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {state?.error && (
          <p role="alert" className="text-xs text-red-600">
            {state.error}
          </p>
        )}
      </div>
      <Button type="submit" variant="secondary" disabled={pending}>
        {pending ? "Menyimpan..." : "Ubah Status"}
      </Button>
    </form>
  );
}
