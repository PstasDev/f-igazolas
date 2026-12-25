import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/** Heading row of an admin section. Sections sit directly on the page, without a card around them. */
export function AdminSection({
  title,
  description,
  actions,
  children,
  className,
}: {
  title: string
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn("min-w-0 space-y-4", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
          {description && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  )
}

/** Ruled list container shared by the admin lists. */
export function AdminList({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("divide-y border-y", className)}>{children}</div>
}

export function AdminEmpty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="py-10">
      <p className="font-medium">{title}</p>
      {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
    </div>
  )
}
