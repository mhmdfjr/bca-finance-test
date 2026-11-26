import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS } from "@/lib/constants";
import type { ApplicationStatus } from "@/lib/types";

const STYLES: Record<ApplicationStatus, string> = {
  SUBMITTED: "border-yellow-500/40 bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-200",
  APPROVED: "border-green-500/40 bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-200",
  REJECTED: "border-red-500/40 bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-200",
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <Badge variant="outline" className={STYLES[status]}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}
