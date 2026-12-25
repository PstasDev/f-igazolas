import { cn } from "@/lib/utils"

export const BELLS = [
  "07:30–08:15", "08:25–09:10", "09:20–10:05", "10:20–11:05", "11:15–12:00",
  "12:20–13:05", "13:25–14:10", "14:20–15:05", "15:15–16:00",
]

export type Tone = "none" | "picked" | "pending" | "approved" | "revision" | "rejected" | "correction"

// Same meanings as in the app
export const TONES: Record<Tone, string> = {
  none: "bg-muted text-muted-foreground",
  picked: "bg-foreground text-background",
  pending: "bg-blue-600 text-white",
  approved: "bg-green-700 text-white",
  revision: "bg-orange-600 text-white",
  rejected: "bg-red-600 text-white",
  correction: "bg-purple-600 text-white",
}

/** A school day as a row of lessons, 0 to 8. */
export function Periods({ hours, tone, corrected = [], label, className }: {
  hours: number[]
  tone: Tone
  corrected?: number[]
  label: string
  className?: string
}) {
  return (
    <span role="img" aria-label={label} className={cn("inline-flex gap-0.5", className)}>
      {BELLS.map((_, hour) => (
        <span
          key={hour}
          className={cn(
            "flex size-6 items-center justify-center rounded text-xs font-semibold tabular-nums",
            TONES[corrected.includes(hour) ? "correction" : hours.includes(hour) ? tone : "none"]
          )}
        >
          {hour}
        </span>
      ))}
    </span>
  )
}

export function Swatch({ tone, children }: { tone: Tone; children: string }) {
  return (
    <span className="inline-flex items-center gap-2 font-semibold">
      <span className={cn("size-4 shrink-0 rounded", TONES[tone])} aria-hidden="true" />
      {children}
    </span>
  )
}
