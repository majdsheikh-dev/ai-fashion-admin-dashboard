import { useState } from "react";
import {
  CircleCheck,
  CircleAlert,
  Info,
  TriangleAlert,
  SquareDashedMousePointer,
  Layers,
  SwatchBook,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge, Alert, Skeleton } from "@/components/ui/feedback";
import { Avatar } from "@/components/ui/navigation";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { MetricCard, StatusBadge } from "@/components/shared/indicators";
import { LoadingState, EmptyState, ErrorState } from "@/components/shared/states";
import { SectionHeader } from "@/components/shared/headers";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";

export function DemoDialogs() {
  const toast = useToast();
  return (
    <>
      <Dialog
        trigger={
          <Button variant="outline">
            <SquareDashedMousePointer />
            Open dialog
          </Button>
        }
        title="Sample details"
        description="Review this synthetic example. Press Escape to return."
      >
        <div className="flex items-center gap-3">
          <Avatar label="Studio sample" initials="ST" />
          Studio edit
          <StatusBadge tone="accent" label="Draft" />
        </div>
      </Dialog>
      <ConfirmationDialog
        trigger={<Button variant="outline">Confirm action</Button>}
        title="Discard sample?"
        description="This demonstrates a confirmation. It won’t remove any data."
        destructive
        confirmLabel="Discard"
        onConfirm={() => toast({ message: "Discard preview complete" })}
      />
    </>
  );
}

const samples = [
  ["Page title", "32 / 38", "text-title font-semibold tracking-tight"],
  ["Section title", "17 / 25", "text-section font-semibold tracking-tight"],
  ["Body", "16 / 24", "text-base"],
  ["Label", "14 / 20", "text-sm font-medium"],
  ["Caption", "12 / 16", "text-xs text-muted-foreground"],
  ["Code", "14 / 20", "font-mono text-sm"],
] as const;
export function TypeExamples() {
  return (
    <Card>
      <SectionHeader
        title="Type scale"
        description="System fonts · Size and line height in pixels"
      />
      <dl className="divide-y">
        {samples.map(([label, scale, style]) => (
          <div key={label} className="grid items-center gap-2 py-5 sm:grid-cols-[12rem_1fr]">
            <dt className="text-sm">
              {label}
              <span className="ms-3 font-mono text-xs text-muted-foreground">{scale}</span>
            </dt>
            <dd className={style}>Studio collection</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

const alerts = [
  ["success", CircleCheck, "Sample saved locally in the preview."],
  ["info", Info, "This example uses synthetic data."],
  ["warning", TriangleAlert, "Review the sample before continuing."],
  ["danger", CircleAlert, "The example could not be saved."],
] as const;
export function FeedbackExamples() {
  const toast = useToast();
  return (
    <div className="grid items-start gap-5 md:grid-cols-2">
      <Card>
        <SectionHeader title="Alerts" icon={MessageSquare} />
        <CardContent>
          {alerts.map(([tone, Icon, text]) => (
            <Alert key={tone} tone={tone}>
              <Icon aria-hidden="true" />
              {text}
            </Alert>
          ))}
        </CardContent>
      </Card>
      <Card>
        <SectionHeader title="Interaction previews" icon={Layers} />
        <div className="flex flex-wrap gap-3">
          <DemoDialogs />
          <Button size="lg" onClick={() => toast({ message: "Example notification" })}>
            Show notification
          </Button>
        </div>
      </Card>
    </div>
  );
}

export function StateExamples() {
  const [retry, setRetry] = useState(false);
  return (
    <div className="grid gap-5 md:grid-cols-3">
      <MetricCard
        label="Sample palette"
        value="6 colors"
        icon={SwatchBook}
        description="Synthetic metric"
      />
      <MetricCard
        label="Sample layers"
        value={3}
        icon={Layers}
        description="Synthetic metric"
      />
      <Card>
        <CardHeader>
          <Avatar label="Sample studio" initials="ST" />
          <Badge tone="accent">Example</Badge>
        </CardHeader>
        <p className="flex items-center gap-2 text-sm">
          <ShieldCheck className="size-4" aria-hidden="true" />
          Restricted access sample
        </p>
      </Card>
      <Card>
        <SectionHeader title="Loading" />
        <Skeleton className="mb-3 w-2/3" />
        <Skeleton />
        <LoadingState label="Loading example…" />
      </Card>
      <Card>
        <SectionHeader title="Empty" />
        <EmptyState title="No examples yet" description="New samples will appear here." />
      </Card>
      <Card>
        <SectionHeader title="Error" />
        {retry ? (
          <Alert tone="success">
            <CircleCheck aria-hidden="true" />
            Sample restored.
          </Alert>
        ) : (
          <ErrorState
            title="Unable to load sample"
            description="Simulated connection failure."
            action={
              <Button variant="outline" className="mt-1" onClick={() => setRetry(true)}>
                Retry
              </Button>
            }
          />
        )}
      </Card>
    </div>
  );
}
