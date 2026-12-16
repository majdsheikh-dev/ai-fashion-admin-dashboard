"use client";
import { Braces, Component, Type, MessageSquareText, PanelsTopLeft } from "lucide-react";
import { PageHeader } from "@/components/shared/headers";
import { ThemeSelector } from "@/components/shared/theme-selector";
import { Badge } from "@/components/ui/feedback";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  TooltipProvider,
} from "@/components/ui/navigation";
import { ToastProvider } from "@/components/ui/toast";
import { ComponentExamples } from "./components";
import { FeedbackExamples, StateExamples, TypeExamples } from "./examples";
import { Silk } from "./silk";

const sections = [
  ["components", "Components", Component, ComponentExamples],
  ["type", "Typography", Type, TypeExamples],
  ["feedback", "Feedback", MessageSquareText, FeedbackExamples],
  ["states", "Cards & states", PanelsTopLeft, StateExamples],
] as const;

export function Showcase({ appName }: { appName: string }) {
  const container = "mx-auto w-full max-w-[1256px] px-4 sm:px-8 lg:px-12";
  return (
    <TooltipProvider delayDuration={350}>
      <ToastProvider>
        <header className="border-b bg-surface">
          <div
            className={
              container + " flex min-h-[72px] flex-wrap items-center justify-between gap-2 py-3"
            }
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="logo size-8 shrink-0 sm:size-9" aria-hidden="true" />
              <span className="text-sm font-semibold tracking-tight wrap-anywhere sm:text-lg">
                {appName}
              </span>
              <span className="ms-2 hidden border-s ps-5 text-sm text-muted-foreground lg:block">
                Admin Dashboard
              </span>
            </div>
            <div className="flex grow items-center justify-between gap-4 sm:grow-0">
              <Badge tone="accent" className="rounded-md border border-brand/20">
                <Braces />
                Development
              </Badge>
              <span aria-hidden="true" className="hidden h-6 border-s sm:block" />
              <ThemeSelector />
            </div>
          </div>
        </header>
        <main className={container + " pb-12"}>
          <div className="relative pt-8 pb-5 sm:pt-10 sm:pb-6">
            <Silk />
            <div className="md:max-w-1/2">
              <PageHeader
                title="Design system"
                description="Explore the interface library with synthetic examples."
              />
            </div>
          </div>
          <Tabs defaultValue="components">
            <TabsList
              aria-label="Design system sections"
              className="max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-1 sm:gap-x-8"
            >
              {sections.map(([id, label, Icon]) => (
                <TabsTrigger key={id} value={id}>
                  <Icon aria-hidden="true" />
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
            {sections.map(([id, , , Examples]) => (
              <TabsContent key={id} value={id}>
                <Examples />
              </TabsContent>
            ))}
          </Tabs>
        </main>
      </ToastProvider>
    </TooltipProvider>
  );
}
