import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CircleDashed } from "lucide-react";
import { modules, destinations, type Destination } from "@/config/navigation";
import { Badge } from "@/components/ui/feedback";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeader } from "@/components/shared/headers";
import { ModuleIcon } from "./module-icon";
import { FashionDrawing } from "./fashion-drawing";

const accents = [
  "bg-accent text-accent-foreground",
  "bg-info/10 text-info",
  "bg-success/10 text-success",
  "bg-danger/10 text-danger",
  "bg-warning/10 text-warning",
  "bg-accent text-accent-foreground",
];

export function ModulePreview({ item }: { item: Destination }) {
  const links = destinations.filter(
    (other) =>
      other.group === item.group &&
      other.href !== item.href &&
      other.href !== modules.overview.href,
  );
  return (
    <>
      <section className="relative isolate flex min-h-64 flex-col justify-center overflow-hidden rounded-xl border bg-card px-5 py-6 shadow-sm sm:min-h-72 sm:p-9 xl:min-h-80 xl:p-12">
        <div className="z-10 flex flex-col items-start gap-4 md:w-[54%]">
          <Badge tone="accent" className="rounded-md border border-brand/20">
            <CircleDashed />
            Planned module
          </Badge>
          <h1 className="text-[1.75rem] font-semibold tracking-tight wrap-anywhere xl:text-title">
            {item.label}
          </h1>
          <p className="max-w-[46ch] text-[15px] leading-6 text-muted-foreground">
            {`This module will let you ${item.description.charAt(0).toLowerCase()}${item.description.slice(1)}`}
          </p>
          <div className="mt-2">
            <Link
              tabIndex={0}
              href={modules.overview.href}
              className={buttonVariants({ variant: "outline" })}
            >
              <ArrowLeft className="rtl:rotate-180" />
              Back to overview
            </Link>
          </div>
        </div>
        <FashionDrawing mobile={false} />
      </section>
      <section className="mt-8">
        <SectionHeader title="Related modules" />
        <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {links.map((link, index) => (
            <li key={link.href}>
              <Link
                tabIndex={0}
                href={link.href}
                className="group relative block h-full rounded-xl border bg-card p-4 shadow-sm transition-colors hover:border-brand max-sm:flex max-sm:items-center max-sm:gap-3 max-sm:pe-9 sm:p-5 xl:p-6"
              >
                <div className="flex items-start justify-between sm:mb-4">
                  <span
                    className={`grid size-10 place-items-center rounded-lg ${accents[index]}`}
                  >
                    <ModuleIcon href={link.href} className="size-5" />
                  </span>
                  <ArrowUpRight
                    className="size-4 text-muted-foreground group-hover:text-accent-foreground max-sm:absolute max-sm:end-3 max-sm:top-5 rtl:-rotate-90"
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0 wrap-anywhere">
                  <h3 className="font-semibold tracking-tight">{link.label}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{link.description}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
