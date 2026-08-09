import Link from "next/link";
import { cn } from "@/lib/utils";

const FILTERS = [
  { value: undefined, label: "Semua" },
  { value: "Open", label: "Open" },
  { value: "In Progress", label: "In Progress" },
  { value: "Pending Customer", label: "Pending Customer" },
  { value: "Resolved", label: "Resolved" },
  { value: "Closed", label: "Closed" },
  { value: "Reopened", label: "Reopened" },
] as const;

export function StatusFilter({
  active,
  basePath = "/customer",
}: {
  active?: string;
  basePath?: string;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter status tiket">
      {FILTERS.map((filter) => {
        const isActive = filter.value === active || (!filter.value && !active);
        return (
          <Link
            key={filter.label}
            href={filter.value ? `${basePath}?status=${encodeURIComponent(filter.value)}` : basePath}
            role="tab"
            aria-selected={isActive}
            className={cn(
              "relative rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
              isActive
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {filter.label}
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-brand-gold"
              />
            )}
          </Link>
        );
      })}
    </div>
  );
}
