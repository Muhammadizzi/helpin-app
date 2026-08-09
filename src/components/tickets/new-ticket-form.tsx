"use client";

import { useActionState } from "react";
import { createTicketAction, type TicketFormState } from "@/lib/actions/tickets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type Category = { id: string; name: string };

export function NewTicketForm({ categories }: { categories: Category[] }) {
  const [state, formAction, pending] = useActionState<TicketFormState, FormData>(
    createTicketAction,
    undefined,
  );

  return (
    <form action={formAction} className="max-w-xl space-y-5">
      <div className="space-y-2">
        <Label htmlFor="subject">
          Subjek <span className="text-destructive">*</span>
        </Label>
        <Input id="subject" name="subject" required minLength={5} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="categoryId">
          Kategori <span className="text-destructive">*</span>
        </Label>
        <Select name="categoryId" required>
          <SelectTrigger id="categoryId" className="w-full">
            <SelectValue placeholder="Pilih kategori" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">
          Deskripsi <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="description"
          name="description"
          required
          minLength={10}
          rows={6}
          placeholder="Jelaskan kendala kamu selengkap mungkin..."
        />
        <p className="text-sm text-muted-foreground">Minimal 10 karakter.</p>
      </div>

      {state?.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? "Mengirim..." : "Kirim Tiket"}
      </Button>
    </form>
  );
}
