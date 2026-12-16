import Link from "next/link";
import { ListChecks, Tags, Shirt } from "lucide-react";
import { modules } from "@/config/navigation";
import { cn } from "@/lib/utils";
export const base = modules.wardrobes.href;
export const titles = { directory: "Wardrobes", taxonomy: "Taxonomy", review: "Review queue" };
const links = [
  ["directory", "Directory", "", Shirt],
  ["taxonomy", "Taxonomy", "/taxonomy", Tags],
  ["review", "Review queue", "/review", ListChecks],
] as const;
export function WardrobeNav({ view }: { view: keyof typeof titles | "details" }) {
  return (
    <nav aria-label="Wardrobe sections" className="flex flex-wrap gap-x-4 border-b sm:gap-x-6">
      {links.map(([key, label, path, Icon]) => (
        <Link
          key={key}
          href={base + path}
          aria-current={key === view ? "page" : undefined}
          className={cn(
            "-mb-px flex min-h-11 items-center gap-2 border-b-2 text-sm font-medium max-sm:text-xs",
            key === view
              ? "border-brand text-accent-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          <Icon aria-hidden="true" className="hidden size-4 sm:inline" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
