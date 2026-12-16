import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { appName } from "@/config/public";
import { ThemeSelector } from "@/components/shared/theme-selector";
import { FashionDrawing } from "@/components/layout/fashion-drawing";
import { CodeXml } from "lucide-react";

function Brand() {
  return (
    <div className="flex min-w-0 items-center gap-3 text-base font-semibold tracking-tight lg:text-xl">
      <span className="logo size-10 shrink-0" aria-hidden="true" />
      <span className="wrap-anywhere">{appName}</span>
    </div>
  );
}

export default function AuthLayout({ children }: { children: ReactNode }) {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <main className="grid min-h-dvh bg-card lg:grid-cols-[46%_1fr]">
      <div className="hidden flex-col border-e bg-background p-10 lg:flex xl:p-14">
        <Brand />
        <div className="my-auto py-10">
          <div className="relative mx-auto aspect-[510/320] max-w-2xl [&>svg]:w-full">
            <FashionDrawing mobile={false} />
          </div>
          <div className="mt-8 text-center">
            <p className="text-xs font-semibold tracking-[.16em] text-accent-foreground uppercase">
              Admin workspace
            </p>
            <p className="mx-auto mt-3 max-w-sm text-2xl font-semibold tracking-tight text-balance xl:text-title">
              Manage the AI Fashion Assistant experience
            </p>
          </div>
        </div>
      </div>
      <div className="flex min-w-0 flex-col px-5 py-5 sm:px-10 sm:py-8">
        <div className="mb-6 lg:hidden">
          <Brand />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-accent px-2 py-1.5 text-xs font-medium text-accent-foreground">
            <CodeXml className="size-4" aria-hidden="true" />
            Development preview
          </span>
          <ThemeSelector />
        </div>
        <div className="mx-auto my-auto w-full max-w-[25rem] py-10">{children}</div>
      </div>
    </main>
  );
}
