import Link from "next/link";
import { cn } from "@/lib/utils";
import { ROLES } from "@/lib/auth/roles";

const FILTERS = [{ value: undefined, label: "Semua" }, ...ROLES.map((role) => ({ value: role, label: role }))] as const;

export function RoleFilter({ active }: { active?: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter role">
      {FILTERS.map((filter) => {
        const isActive = filter.value === active || (!filter.value && !active);
        return (
          <Link
            key={filter.label}
            href={filter.value ? `/admin?role=${encodeURIComponent(filter.value)}` : "/admin"}
            role="tab"
            aria-selected={isActive}
            className={cn(
              "relative rounded-full border px-3 py-1.5 text-sm font-medium capitalize transition-colors",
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
