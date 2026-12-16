import { Users, UserRoundCheck, Shirt, Sparkles, CheckCheck, Activity } from "lucide-react";
import { MetricCard } from "@/components/shared/indicators";
import { Badge } from "@/components/ui/feedback";
import { change, rate, format } from "../utils";
import type { Metrics } from "../contracts";

function Comparison({
  now,
  prior,
  points = false,
  days,
}: {
  now: number | null;
  prior: number | null;
  points?: boolean;
  days: number;
}) {
  const delta =
    prior === null || now === null ? null : points ? now - prior : change(now, prior);
  if (delta === null) return <>No comparable baseline</>;
  const rounded = Number(delta.toFixed(1));
  return (
    <>
      <Badge
        className="me-1.5"
        tone={rounded > 0 ? "success" : rounded < 0 ? "danger" : "neutral"}
      >
        {rounded > 0 ? "↑ +" : rounded < 0 ? "↓ " : ""}
        {rounded}
        {points ? " pp" : "%"}
      </Badge>
      <span className="text-xs">vs prior {days} days</span>
    </>
  );
}
export function SummaryCards({ metrics, days }: { metrics: Metrics; days: number }) {
  const { current: c, previous: p } = metrics;
  const success = rate(c);
  const classes = "p-4 sm:p-5";
  return (
    <section
      aria-label="Overview metrics"
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 xl:gap-4"
    >
      <MetricCard
        className={classes}
        label="Registered users"
        icon={Users}
        value={format(metrics.registered)}
        description="All-time total"
      />
      <MetricCard
        className={classes}
        label="Active users"
        icon={UserRoundCheck}
        value={format(c.active)}
        description={<Comparison now={c.active} prior={p.active} days={days} />}
      />
      <MetricCard
        className={classes}
        label="Wardrobe items"
        icon={Shirt}
        value={format(metrics.items)}
        description="All categories · Snapshot"
      />
      <MetricCard
        className={classes}
        label="Outfit recommendations"
        icon={Sparkles}
        value={format(c.generated)}
        description={<Comparison now={c.generated} prior={p.generated} days={days} />}
      />
      <MetricCard
        className={classes}
        label="AI request success rate"
        icon={CheckCheck}
        value={success === null ? "Not applicable" : success.toFixed(2) + "%"}
        description={<Comparison now={success} prior={rate(p)} days={days} points />}
      />
      <MetricCard
        className={classes}
        label="AI requests"
        icon={Activity}
        value={format(c.failed + c.successful)}
        description={
          <Comparison
            now={c.failed + c.successful}
            prior={p.failed + p.successful}
            days={days}
          />
        }
      />
    </section>
  );
}
