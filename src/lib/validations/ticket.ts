import { z } from "zod";

export const createTicketSchema = z.object({
  subject: z.string().trim().min(5, "Subjek minimal 5 karakter"),
  description: z.string().trim().min(10, "Deskripsi minimal 10 karakter"),
  categoryId: z.uuid("Kategori tidak valid"),
});

export const createMessageSchema = z.object({
  ticketId: z.uuid("Tiket tidak valid"),
  body: z.string().trim().min(1, "Pesan tidak boleh kosong"),
  isInternal: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
});

export const TICKET_STATUSES = [
  "Open",
  "In Progress",
  "Pending Customer",
  "Resolved",
  "Closed",
  "Reopened",
] as const;

export type TicketStatus = (typeof TICKET_STATUSES)[number];

// Alur status resmi (lihat CLAUDE.md). Agent wajib ikut peta ini;
// supervisor boleh override bebas (lihat updateTicketStatusAction).
export const STATUS_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  Open: ["In Progress"],
  "In Progress": ["Pending Customer", "Resolved"],
  "Pending Customer": ["In Progress", "Resolved"],
  Resolved: ["Closed", "Reopened"],
  Closed: ["Reopened"],
  Reopened: ["In Progress"],
};

export function getAllowedNextStatuses(current: string): TicketStatus[] {
  return STATUS_TRANSITIONS[current as TicketStatus] ?? [];
}

export const updateTicketStatusSchema = z.object({
  ticketId: z.uuid("Tiket tidak valid"),
  status: z.enum(TICKET_STATUSES, "Status tidak valid"),
});

export const reassignTicketSchema = z.object({
  ticketId: z.uuid("Tiket tidak valid"),
  agentId: z.uuid("Agent tidak valid"),
});
