import { AlertTriangle, CheckCircle2, Clock3, XCircle, type LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { IgazolasAllapot } from "@/lib/types"

const STATUS_PRESENTATION: Record<
  IgazolasAllapot,
  {
    label: string
    variant: "pending" | "approved" | "rejected" | "revision"
    icon: LucideIcon
  }
> = {
  "Függőben": { label: "Függőben", variant: "pending", icon: Clock3 },
  Elfogadva: { label: "Jóváhagyva", variant: "approved", icon: CheckCircle2 },
  Elutasítva: { label: "Elutasítva", variant: "rejected", icon: XCircle },
  "Hiánypótlásra visszaküldve": {
    label: "Hiánypótlásra visszaküldve",
    variant: "revision",
    icon: AlertTriangle,
  },
}

export function IgazolasStatusBadge({
  status,
  className,
}: {
  status: IgazolasAllapot
  className?: string
}) {
  const { label, variant, icon: Icon } = STATUS_PRESENTATION[status]

  return (
    <Badge variant={variant} className={className}>
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  )
}
