"use client";

import { useActionState, useRef, useEffect } from "react";
import { createMessageAction, type TicketFormState } from "@/lib/actions/tickets";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ReplyForm({ ticketId }: { ticketId: string }) {
  const [state, formAction, pending] = useActionState<TicketFormState, FormData>(
    createMessageAction,
    undefined,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!pending && !state?.error) {
      formRef.current?.reset();
    }
  }, [pending, state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      <input type="hidden" name="ticketId" value={ticketId} />
      <div className="space-y-2">
        <Label htmlFor="body">Balasan</Label>
        <Textarea
          id="body"
          name="body"
          required
          rows={4}
          placeholder="Tulis balasan kamu..."
        />
      </div>

      {state?.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? "Mengirim..." : "Kirim Balasan"}
      </Button>
    </form>
  );
}
