"use client";

import { useActionState } from "react";
import { reassignTicketAction, type TicketFormState } from "@/lib/actions/tickets";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type AgentOption = { id: string; full_name: string | null };

export function AssigneeForm({
  ticketId,
  agents,
  currentAgentId,
}: {
  ticketId: string;
  agents: AgentOption[];
  currentAgentId: string | null;
}) {
  const [state, formAction, pending] = useActionState<TicketFormState, FormData>(
    reassignTicketAction,
    undefined,
  );

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="ticketId" value={ticketId} />
      <div className="space-y-1">
        {/* key={currentAgentId}: remount bersih tiap currentAgentId berubah
            (mis. setelah reassign sukses), daripada sinkronkan prop -> state
            lewat useEffect. Lihat catatan yang sama di status-update-form.tsx. */}
        <Select
          key={currentAgentId ?? "unassigned"}
          name="agentId"
          defaultValue={currentAgentId ?? undefined}
          required
        >
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Pilih agent" />
          </SelectTrigger>
          <SelectContent>
            {agents.map((agent) => (
              <SelectItem key={agent.id} value={agent.id}>
                {agent.full_name || agent.id}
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
        {pending ? "Menyimpan..." : currentAgentId ? "Reassign" : "Assign"}
      </Button>
    </form>
  );
}
