import {
  CircleDotIcon,
  RefreshCwIcon,
  ClockIcon,
  CheckCircle2Icon,
  XCircleIcon,
  RotateCcwIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export type TicketStatus =
  | "Open"
  | "In Progress"
  | "Pending Customer"
  | "Resolved"
  | "Closed"
  | "Reopened";

// Warna tiap status sengaja dijauhkan dari warna brand SIGAP
// (navy #113056 dipakai untuk primary, emas #E7B00B untuk aksen)
// supaya badge status tidak tertukar dengan elemen brand di UI.
const STATUS_STYLE: Record<
  TicketStatus,
  { label: string; icon: typeof CircleDotIcon; className: string }
> = {
  Open: {
    label: "Open",
    icon: CircleDotIcon,
    className:
      "bg-cyan-100 text-cyan-800 border-cyan-200 dark:bg-cyan-950/50 dark:text-cyan-300 dark:border-cyan-900",
  },
  "In Progress": {
    label: "In Progress",
    icon: RefreshCwIcon,
    className:
      "bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-900",
  },
  "Pending Customer": {
    label: "Pending Customer",
    icon: ClockIcon,
    className:
      "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-900",
  },
  Resolved: {
    label: "Resolved",
    icon: CheckCircle2Icon,
    className:
      "bg-green-100 text-green-800 border-green-200 dark:bg-green-950/50 dark:text-green-300 dark:border-green-900",
  },
  Closed: {
    label: "Closed",
    icon: XCircleIcon,
    className:
      "bg-muted text-muted-foreground border-border",
  },
  Reopened: {
    label: "Reopened",
    icon: RotateCcwIcon,
    className:
      "bg-pink-100 text-pink-800 border-pink-200 dark:bg-pink-950/50 dark:text-pink-300 dark:border-pink-900",
  },
};

export function TicketStatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLE[status as TicketStatus] ?? STATUS_STYLE.Open;
  const Icon = style.icon;

  return (
    <Badge variant="outline" className={style.className}>
      <Icon className="size-3" />
      {style.label}
    </Badge>
  );
}
