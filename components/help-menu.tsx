"use client"

import Link from "next/link"
import { BookOpen, CircleHelp, Info, RotateCcw } from "lucide-react"
import { toast } from "sonner"
import { useFrontendConfig } from "@/app/context/FrontendConfigContext"
import { useRole } from "@/app/context/RoleContext"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { TOUR_IDS } from "@/lib/onboarding-tours"

/** Help actions shared by the desktop header and the mobile "Több" drawer. */
export function useHelpActions() {
  const { user } = useRole()
  const { updateConfig } = useFrontendConfig()

  const restartTours = async () => {
    try {
      await updateConfig({
        onboarding: {
          completedTours: Object.fromEntries(Object.values(TOUR_IDS).map((id) => [id, false])),
        },
      })
      toast.success("A bevezető túrák újra megjelennek az egyes oldalakon.")
    } catch {
      toast.error("Nem sikerült újraindítani a túrákat.")
    }
  }

  return {
    guideHref: user?.role === "teacher" ? "/utmutato/osztalyfonoki" : "/utmutato/tanuloi",
    restartTours,
  }
}

export function HelpMenu() {
  const { guideHref, restartTours } = useHelpActions()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" size="icon" variant="ghost" aria-label="Súgó" className="hidden md:inline-flex">
          <CircleHelp className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href={guideHref} target="_blank">
            <BookOpen aria-hidden="true" />
            Útmutató megnyitása
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void restartTours()}>
          <RotateCcw aria-hidden="true" />
          Bevezető túra újraindítása
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/bemutato" target="_blank">
            <Info aria-hidden="true" />
            Az Igazoláskezelőről
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
