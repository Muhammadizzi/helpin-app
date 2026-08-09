"use client";

import { useActionState } from "react";
import { updateTicketStatusAction, type TicketFormState } from "@/lib/actions/tickets";
import { TICKET_STATUSES, getAllowedNextStatuses } from "@/lib/validations/ticket";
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
  restrictToFlow = false,
}: {
  ticketId: string;
  currentStatus: string;
  /** Agent hanya boleh pilih transisi valid; supervisor boleh bebas. */
  restrictToFlow?: boolean;
}) {
  const [state, formAction, pending] = useActionState<TicketFormState, FormData>(
    updateTicketStatusAction,
    undefined,
  );

  const options = restrictToFlow
    ? [
        currentStatus,
        ...getAllowedNextStatuses(currentStatus).filter((s) => s !== currentStatus),
      ]
    : TICKET_STATUSES;

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="ticketId" value={ticketId} />
      <div className="space-y-1">
        {/* key={currentStatus}: remount bersih tiap currentStatus berubah
            (mis. setelah revalidatePath), daripada sinkronkan prop -> state
            lewat useEffect (anti-pattern, juga memicu ulang warning Base UI
            soal defaultValue berubah pada instance yang sama). */}
        <Select key={currentStatus} name="status" defaultValue={currentStatus} required>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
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
