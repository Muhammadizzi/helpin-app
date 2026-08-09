import { createClient } from "@/lib/supabase/server";
import { NewTicketForm } from "@/components/tickets/new-ticket-form";

export default async function NewTicketPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("name");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Buat Tiket Baru</h1>
        <p className="text-sm text-muted-foreground">
          Ceritakan kendala kamu, tim support kami akan segera membantu.
        </p>
      </div>

      <NewTicketForm categories={categories ?? []} />
    </div>
  );
}
