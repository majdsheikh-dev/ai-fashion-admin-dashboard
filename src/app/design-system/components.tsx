import { useState, useSyncExternalStore } from "react";
import {
  Bell,
  Bookmark,
  Check,
  Copy,
  Download,
  Ellipsis,
  Layers,
  MousePointer2,
  Palette,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Tags,
  Trash2,
} from "lucide-react";
import { SectionHeader } from "@/components/shared/headers";
import { StatusBadge } from "@/components/shared/indicators";
import { Button, IconButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox, Input, Label, Select, Switch, Textarea } from "@/components/ui/fields";
import { Separator, Spinner } from "@/components/ui/feedback";
import { DropdownMenu, DropdownMenuItem, Tooltip } from "@/components/ui/navigation";
import { useToast } from "@/components/ui/toast";
import { DemoDialogs } from "./examples";

const palette = [
  ["Primary", "--chart-1", "bg-chart-1"],
  ["Success", "--chart-2", "bg-chart-2"],
  ["Warning", "--chart-3", "bg-chart-3"],
  ["Danger", "--chart-4", "bg-chart-4"],
  ["Info", "--chart-5", "bg-chart-5"],
  ["Neutral", "--chart-6", "bg-chart-6"],
] as const;

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  return () => observer.disconnect();
}
function useSwatches() {
  // Read the active CSS variables so the copied HEX values cannot drift from the palette.
  return useSyncExternalStore(
    subscribe,
    () => {
      const styles = getComputedStyle(document.documentElement);
      return palette
        .map(([, token]) => styles.getPropertyValue(token).trim().toUpperCase())
        .join(",");
    },
    () => undefined,
  )?.split(",");
}

function ColorPalette() {
  const colors = useSwatches();
  const toast = useToast();
  async function copy(hex: string) {
    try {
      await navigator.clipboard.writeText(hex);
      toast({ message: `Copied ${hex}`, tone: "success" });
    } catch {
      toast({ message: `Copy unavailable. Color value is ${hex}.` });
    }
  }
  return (
    <Card>
      <SectionHeader
        icon={Palette}
        title="Color palette"
        action={
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Copy className="size-3.5" aria-hidden="true" />
            Click to copy
          </span>
        }
      />
      <div className="grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-6">
        {palette.map(([label, token, color], i) => {
          const hex = colors?.[i];
          return (
            <button
              key={token}
              type="button"
              className="group min-w-0 rounded-md text-start"
              aria-label={`Copy ${label} ${hex ?? ""}`}
              disabled={!hex}
              onClick={() => hex && copy(hex)}
            >
              <span
                className={`mb-2.5 block h-16 rounded-lg transition-transform motion-safe:group-hover:-translate-y-1 ${color}`}
              />
              <span className="block text-[13px] font-medium">{label}</span>
              <span className="block font-mono text-xs text-muted-foreground">
                {hex ?? "—"}
              </span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

function Buttons() {
  const toast = useToast();
  const [saved, setSaved] = useState(false);
  const preview = (label: string) => toast({ message: label + " button preview" });
  return (
    <Card>
      <SectionHeader title="Buttons" icon={MousePointer2} />
      <div className="flex flex-wrap items-center gap-2.5">
        <Button onClick={() => preview("Primary")}>
          <Plus />
          Primary
        </Button>
        <Button variant="secondary" onClick={() => preview("Secondary")}>
          Secondary
        </Button>
        <Button variant="outline" onClick={() => preview("Outline")}>
          Outline
        </Button>
        <Button variant="ghost" onClick={() => preview("Ghost")}>
          Ghost
        </Button>
        <Button variant="destructive" onClick={() => preview("Delete")}>
          <Trash2 />
          Delete
        </Button>
      </div>
      <Separator className="my-4" />
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" onClick={() => preview("Small")}>
          Small
        </Button>
        <Button disabled>Disabled</Button>
        <Button disabled variant="secondary">
          <Spinner />
          Loading
        </Button>
        <Button variant="link" className="px-1" onClick={() => preview("Link")}>
          Link
        </Button>
        <Tooltip content={saved ? "Remove bookmark" : "Bookmark example"}>
          <IconButton
            variant="outline"
            aria-pressed={saved}
            label="Bookmark example"
            onClick={() => setSaved(!saved)}
          >
            <Bookmark className={saved ? "fill-current" : ""} />
          </IconButton>
        </Tooltip>
        <DropdownMenu
          trigger={
            <IconButton label="More actions" variant="outline">
              <Ellipsis />
            </IconButton>
          }
        >
          <DropdownMenuItem onSelect={() => preview("Duplicate")}>
            <Copy />
            Duplicate example
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => preview("Export")}>
            <Download />
            Preview export
          </DropdownMenuItem>
        </DropdownMenu>
      </div>
    </Card>
  );
}

function FormControls() {
  const [version, setVersion] = useState(0);
  const toast = useToast();
  return (
    <Card>
      <SectionHeader
        title="Form controls"
        icon={SlidersHorizontal}
        action={
          <Button
            variant="ghost"
            size="sm"
            className="-my-1 -me-2 text-muted-foreground"
            onClick={() => {
              setVersion((v) => v + 1);
              toast({ message: "Form reset" });
            }}
          >
            <RotateCcw />
            Reset
          </Button>
        }
      />
      <div className="grid gap-5" key={version}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid min-w-0 gap-2">
            <Label htmlFor="sample-name">Sample name</Label>
            <Input autoComplete="off" id="sample-name" placeholder="Studio edit" />
          </div>
          <div className="grid min-w-0 gap-2">
            <Label htmlFor="category">Category</Label>
            <Select
              id="category"
              placeholder="Select category"
              options={[
                { value: "clothing", label: "Clothing" },
                { value: "shoes", label: "Footwear" },
                { value: "accessories", label: "Accessories" },
              ]}
            />
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            className="min-h-25"
            placeholder="Add a short description…"
            id="description"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Label className="flex min-h-8 cursor-pointer items-center gap-2.5" htmlFor="details">
            <Checkbox id="details" defaultChecked />
            Include details
          </Label>
          <Label className="flex min-h-8 cursor-pointer items-center gap-2.5" htmlFor="preview">
            <Switch id="preview" defaultChecked />
            Live preview
          </Label>
        </div>
      </div>
    </Card>
  );
}

export function ComponentExamples() {
  const toast = useToast();
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.14fr_1fr]">
      <div className="grid min-w-0 gap-5">
        <ColorPalette />
        <Buttons />
        <Card>
          <SectionHeader icon={Tags} title="Status badges" />
          <div className="flex flex-wrap gap-2.5">
            <StatusBadge tone="success" label="Active" />
            <StatusBadge tone="warning" label="Pending" />
            <StatusBadge tone="danger" label="Failed" />
            <StatusBadge tone="info" label="In review" />
            <StatusBadge tone="neutral" label="Inactive" />
            <StatusBadge tone="accent" label="Draft" />
          </div>
        </Card>
      </div>
      <div className="grid min-w-0 gap-5">
        <FormControls />
        <Card>
          <SectionHeader title="Dialogs & notifications" icon={Layers} />
          <div className="flex flex-wrap gap-3">
            <DemoDialogs />
            <Button
              variant="secondary"
              onClick={() => toast({ message: "Example notification", tone: "success" })}
            >
              <Bell />
              Show toast
            </Button>
          </div>
          <Separator className="my-4" />
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Check className="size-4 shrink-0 text-success" />
            Preview only. No changes are saved.
          </p>
        </Card>
      </div>
    </div>
  );
}
