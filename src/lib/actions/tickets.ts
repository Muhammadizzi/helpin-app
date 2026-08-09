"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createMessageSchema, createTicketSchema } from "@/lib/validations/ticket";

export type TicketFormState = { error: string } | undefined;

export async function createTicketAction(
  _prevState: TicketFormState,
  formData: FormData,
): Promise<TicketFormState> {
  const parsed = createTicketSchema.safeParse({
    subject: formData.get("subject"),
    description: formData.get("description"),
    categoryId: formData.get("categoryId"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data, error } = await supabase
    .from("tickets")
    .insert({
      subject: parsed.data.subject,
      description: parsed.data.description,
      category_id: parsed.data.categoryId,
      customer_id: user.id,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: "Gagal membuat tiket. Coba lagi." };
  }

  revalidatePath("/customer");
  redirect(`/customer/tickets/${data.id}`);
}

export async function createMessageAction(
  _prevState: TicketFormState,
  formData: FormData,
): Promise<TicketFormState> {
  const parsed = createMessageSchema.safeParse({
    ticketId: formData.get("ticketId"),
    body: formData.get("body"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { error } = await supabase.from("ticket_messages").insert({
    ticket_id: parsed.data.ticketId,
    sender_id: user.id,
    body: parsed.data.body,
    is_internal: false,
  });

  if (error) {
    return { error: "Gagal mengirim balasan. Coba lagi." };
  }

  revalidatePath(`/customer/tickets/${parsed.data.ticketId}`);
  return undefined;
}
