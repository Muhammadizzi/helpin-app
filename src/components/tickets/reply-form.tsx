"use client";

import { useActionState, useRef, useEffect, useId } from "react";
import { LockIcon } from "lucide-react";
import { createMessageAction, type TicketFormState } from "@/lib/actions/tickets";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

export function ReplyForm({
  ticketId,
  allowInternal = false,
}: {
  ticketId: string;
  allowInternal?: boolean;
}) {
  const [state, formAction, pending] = useActionState<TicketFormState, FormData>(
    createMessageAction,
    undefined,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const internalId = useId();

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

      {allowInternal && (
        <div className="flex items-center gap-2">
          <Checkbox id={internalId} name="isInternal" value="true" />
          <Label
            htmlFor={internalId}
            className="flex items-center gap-1.5 text-sm font-normal text-muted-foreground"
          >
            <LockIcon className="size-3.5" />
            Catatan internal (tidak terlihat customer)
          </Label>
        </div>
      )}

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
