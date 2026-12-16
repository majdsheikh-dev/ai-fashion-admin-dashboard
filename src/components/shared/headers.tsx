import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type HeaderProps = { title: string; description?: string; action?: ReactNode };
export function PageHeader({ title, description, action }: HeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-[1.75rem] font-semibold tracking-tight sm:text-title">{title}</h1>
        {description && <p className="mt-2 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function SectionHeader({
  title,
  description,
  icon: Icon,
  action,
}: HeaderProps & { icon?: LucideIcon }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 className="flex items-center gap-2.5 text-section font-semibold tracking-tight">
          {Icon && (
            <Icon aria-hidden="true" className="size-[1.15rem] text-accent-foreground" />
          )}
          {title}
        </h2>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}
