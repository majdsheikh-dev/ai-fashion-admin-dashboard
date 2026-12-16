import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Badge, type Tone } from "@/components/ui/feedback";
import { Card } from "@/components/ui/card";

export function StatusBadge({ label, tone }: { label: string; tone: Tone }) {
  return (
    <Badge tone={tone}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {label}
    </Badge>
  );
}

type MetricCardProps = {
  label: string;
  value: string | number;
  description?: ReactNode;
  className?: string;
  icon?: LucideIcon;
};
export function MetricCard({
  label,
  value,
  description,
  className,
  icon: Icon,
}: MetricCardProps) {
  return (
    <Card className={className}>
      <dl>
        <dt className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
          {label}
          {Icon && <Icon aria-hidden="true" className="size-5 text-accent-foreground" />}
        </dt>
        <dd className="mt-2 text-2xl font-semibold wrap-anywhere tabular-nums">{value}</dd>
      </dl>
      {description && <p className="mt-2 text-sm text-muted-foreground">{description}</p>}
    </Card>
  );
}
