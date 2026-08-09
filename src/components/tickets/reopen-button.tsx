"use client";

import { useActionState } from "react";
import { RotateCcwIcon } from "lucide-react";
import { reopenTicketAction, type TicketFormState } from "@/lib/actions/tickets";
import { Button } from "@/components/ui/button";

export function ReopenButton({ ticketId }: { ticketId: string }) {
  const [state, formAction, pending] = useActionState<TicketFormState, FormData>(
    reopenTicketAction,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-1">
      <input type="hidden" name="ticketId" value={ticketId} />
      <Button type="submit" variant="outline" disabled={pending}>
        <RotateCcwIcon />
        {pending ? "Membuka kembali..." : "Buka Kembali Tiket"}
      </Button>
      {state?.error && (
        <p role="alert" className="text-xs text-red-600">
          {state.error}
        </p>
      )}
    </form>
  );
}
