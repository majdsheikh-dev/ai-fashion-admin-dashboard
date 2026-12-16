import { CircleCheck } from "lucide-react";
import { ThemeSelector } from "@/components/shared/theme-selector";
import { Badge } from "@/components/ui/feedback";
import { appName } from "@/config/public";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col items-end gap-6 px-5 py-6 sm:px-10">
      <ThemeSelector />
      <div className="my-auto grid w-full min-w-0 grid-cols-1 items-center gap-6 rounded-xl border bg-card px-5 py-10 shadow-sm sm:px-12 md:grid-cols-2 lg:px-16">
        <div className="flex min-w-0 flex-col items-center gap-7 md:items-start md:gap-9">
          <p className="flex max-w-full items-center gap-3 text-base font-semibold tracking-tight sm:text-xl">
            <span className="logo size-10 shrink-0" aria-hidden="true" />
            <span className="wrap-anywhere">{appName}</span>
          </p>
          <h1 className="text-center text-4xl font-semibold tracking-tight md:text-start lg:text-5xl">
            Admin <br />
            Dashboard
          </h1>
          <Badge tone="success" className="px-3 py-2 text-sm">
            <CircleCheck size={18} aria-hidden="true" />
            Foundation ready
          </Badge>
        </div>
        <div
          aria-hidden="true"
          className="illustration mx-auto aspect-square w-full max-w-72 md:max-w-none"
        />
      </div>
    </main>
  );
}
