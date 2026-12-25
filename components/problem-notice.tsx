"use client"

import { useState } from "react"
import { Check, Copy, X } from "lucide-react"
import { copyProblem, supportMailto, type Problem } from "@/lib/problem"

/** Error that stays on the page: what happened, what to do, and a code to pass on. */
export function ProblemNotice({ problem, onClose }: { problem: Problem; onClose: () => void }) {
  const [copied, setCopied] = useState(false)

  return (
    <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-950 dark:bg-red-950/60 dark:text-red-50">
      <div className="flex items-start justify-between gap-3">
        <p className="text-base font-semibold leading-snug">{problem.title}</p>
        <button type="button" onClick={onClose} aria-label="Hibaüzenet bezárása" className="-mr-2 -mt-2 rounded-md p-2 hover:bg-red-950/10 dark:hover:bg-white/10">
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      <p className="mt-1">{problem.advice}</p>
      <p className="mt-3">
        Hibakód: <code className="block select-all break-all font-mono text-[13px] font-semibold">{problem.code}</code>
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 font-medium">
        <button
          type="button"
          className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
          onClick={async () => setCopied(await copyProblem(problem))}
        >
          {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          <span aria-live="polite">{copied ? "Másolva" : "Részletek másolása"}</span>
        </button>
        <a href={supportMailto(problem)} className="underline-offset-4 hover:underline">Segítséget kérek</a>
      </div>
    </div>
  )
}
