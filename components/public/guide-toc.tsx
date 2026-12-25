"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

export function GuideToc({ entries }: { entries: Array<{ id: string; title: string }> }) {
  const [active, setActive] = useState(entries[0]?.id)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (sections) => {
        const visible = sections.find((section) => section.isIntersecting)
        if (visible) setActive(visible.target.id)
      },
      { rootMargin: "-15% 0px -75% 0px" }
    )
    entries.forEach(({ id }) => {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    })
    return () => observer.disconnect()
  }, [entries])

  const list = (
    <ol className="text-sm">
      {entries.map(({ id, title }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            onClick={() => setOpen(false)}
            aria-current={active === id ? "location" : undefined}
            className={cn(
              "flex min-h-11 items-center rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-current lg:min-h-0 lg:py-1.5",
              active === id ? "font-semibold text-coral" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {title}
          </a>
        </li>
      ))}
    </ol>
  )

  return (
    <nav aria-label="Tartalom" className="print:hidden max-lg:sticky max-lg:top-0 max-lg:z-20 max-lg:-mx-4 max-lg:border-b max-lg:bg-background max-lg:px-4 sm:max-lg:-mx-6 sm:max-lg:px-6">
      <div className="lg:hidden">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
          className="flex min-h-12 w-full items-center justify-between gap-3 text-left text-sm font-medium"
        >
          <span className="truncate">{entries.find((entry) => entry.id === active)?.title}</span>
          <span className="shrink-0 text-muted-foreground">{open ? "Bezárás" : "Tartalom"}</span>
        </button>
        {open && <div className="max-h-[70vh] overflow-y-auto border-t py-2">{list}</div>}
      </div>
      <div className="hidden lg:sticky lg:top-8 lg:block lg:py-12">{list}</div>
    </nav>
  )
}
