"use client";

import { useActionState, useEffect, useState } from "react";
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
  const [status, setStatus] = useState(currentStatus);

  // Sinkron ulang kalau prop currentStatus berubah (mis. setelah
  // revalidatePath dari server action lain menyegarkan halaman).
  useEffect(() => {
    setStatus(currentStatus);
  }, [currentStatus]);

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="ticketId" value={ticketId} />
      <div className="space-y-1">
        <Select
          name="status"
          value={status}
          onValueChange={(value) => value && setStatus(value)}
          required
        >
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
