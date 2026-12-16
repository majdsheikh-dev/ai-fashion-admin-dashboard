import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

type Heading = { title: string; description: string; icon: LucideIcon; status?: boolean };
export function AuthHeader({ title, description, icon: Icon, status }: Heading) {
  return (
    <header className="mb-7">
      <span className="mb-5 grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground">
        <Icon aria-hidden="true" />
      </span>
      <h1 className="text-[1.75rem] font-semibold tracking-tight sm:text-title">{title}</h1>
      <p className="mt-2 leading-6 text-muted-foreground" role={status ? "status" : undefined}>
        {description}
      </p>
    </header>
  );
}
export function AuthCard({ children, ...props }: Heading & { children: ReactNode }) {
  return (
    <section>
      <AuthHeader {...props} />
      {children}
    </section>
  );
}
export function AuthStatusPage(props: Heading) {
  return (
    <AuthCard {...props} status>
      <Link
        tabIndex={0}
        className={buttonVariants({ className: "w-full min-h-12" })}
        href="/login"
      >
        <ArrowLeft aria-hidden="true" />
        Back to sign in
      </Link>
      <p className="mt-5 text-sm text-muted-foreground">
        Preview only. No account or session was checked.
      </p>
    </AuthCard>
  );
}
