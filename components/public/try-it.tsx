"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { BELLS, TONES, type Tone } from "./periods"

type Stage = "fill" | "pending" | "approved" | "revision" | "rejected"

const RESULT: Record<Exclude<Stage, "fill">, { label: string; text: string }> = {
  pending: { label: "Függőben", text: "Az osztályfőnöködre vár. Most légy te az osztályfőnök: hogyan döntesz?" },
  approved: { label: "Jóváhagyva", text: "Az osztályfőnök elfogadta. A diák azonnal látja a listájában." },
  revision: { label: "Hiánypótlás", text: "„Kérlek, tölts fel orvosi papírt is.” A diák e-mailt kap, javít, és újra beküldi." },
  rejected: { label: "Elutasítva", text: "A diák látja a döntést és az osztályfőnök megjegyzését." },
}

const button = "min-h-11 rounded-md px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

/** Playable sample of the whole flow. Nothing leaves the page. */
export function TryIt() {
  const [hours, setHours] = useState<number[]>([1, 2])
  const [stage, setStage] = useState<Stage>("fill")
  const tone: Tone = stage === "fill" ? "picked" : stage
  const sorted = [...hours].sort((a, b) => a - b)

  const toggle = (hour: number) =>
    setHours((current) => (current.includes(hour) ? current.filter((item) => item !== hour) : [...current, hour]))

  return (
    <div className="rounded-lg bg-background p-5 text-foreground shadow-xl sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-serif text-xl font-semibold">Igazolás</p>
        <p className="text-sm text-muted-foreground">Próbáld ki, ez csak minta</p>
      </div>

      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 border-y py-3 text-sm">
        <dt className="text-muted-foreground">Diák</dt><dd>Minta Diák, 24F</dd>
        <dt className="text-muted-foreground">Ok</dt><dd>Rosszullét</dd>
      </dl>

      <fieldset className="mt-4" disabled={stage !== "fill"}>
        <legend className="text-sm font-medium">{stage === "fill" ? "Melyik órákról hiányoztál?" : "Hiányzott órák"}</legend>
        <div className="mt-2 grid grid-cols-9 gap-1">
          {BELLS.map((bell, hour) => {
            const picked = hours.includes(hour)
            return (
              <button
                key={hour}
                type="button"
                aria-pressed={picked}
                aria-label={`${hour}. óra, ${bell}`}
                onClick={() => toggle(hour)}
                className={cn(
                  "h-12 rounded-md text-base font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground enabled:cursor-pointer",
                  TONES[picked ? tone : "none"]
                )}
              >
                {hour}
              </button>
            )
          })}
        </div>
        <p className="mt-2 min-h-5 text-sm tabular-nums text-muted-foreground">
          {sorted.length > 0
            ? `${sorted.map((hour) => `${hour}.`).join(", ")} óra, ${BELLS[sorted[0]].slice(0, 5)} és ${BELLS[sorted[sorted.length - 1]].slice(-5)} között`
            : "Koppints azokra az órákra, amelyeken nem voltál bent."}
        </p>
      </fieldset>

      <div className="mt-4 min-h-32 border-t pt-4" aria-live="polite">
        {stage === "fill" ? (
          <button
            type="button"
            disabled={hours.length === 0}
            onClick={() => setStage("pending")}
            className={cn(button, "w-full bg-foreground text-background disabled:opacity-40")}
          >
            Beküldöm
          </button>
        ) : (
          <>
            <p className="text-sm">
              <span className={cn("mr-2 inline-block rounded px-2 py-0.5 font-semibold", TONES[stage])}>{RESULT[stage].label}</span>
              {RESULT[stage].text}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {stage === "pending" ? (
                <>
                  <button type="button" className={cn(button, TONES.approved)} onClick={() => setStage("approved")}>Jóváhagyom</button>
                  <button type="button" className={cn(button, TONES.revision)} onClick={() => setStage("revision")}>Hiánypótlást kérek</button>
                  <button type="button" className={cn(button, TONES.rejected)} onClick={() => setStage("rejected")}>Elutasítom</button>
                </>
              ) : (
                <button type="button" className={cn(button, "bg-muted")} onClick={() => setStage("fill")}>Újrakezdem</button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
