import Link from "next/link";
import { Button } from "@/components/ui/button";
import { APPLICATION_STATUSES, STATUS_LABELS } from "@/lib/constants";
import type { ApplicationStatus } from "@/lib/types";

const TABS: { label: string; value?: ApplicationStatus }[] = [
  { label: "Semua" },
  ...APPLICATION_STATUSES.map((status) => ({
    label: STATUS_LABELS[status],
    value: status,
  })),
];

export function StatusTabs({ current }: { current?: ApplicationStatus }) {
  return (
    <nav className="flex flex-wrap gap-2">
      {TABS.map((tab) => {
        const active = tab.value === current;
        const href = tab.value ? `/?status=${tab.value}` : "/";
        return (
          <Button
            key={tab.value ?? "all"}
            asChild
            size="sm"
            variant={active ? "default" : "outline"}
          >
            <Link href={href}>{tab.label}</Link>
          </Button>
        );
      })}
    </nav>
  );
}
