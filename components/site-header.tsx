"use client"

import { Settings } from "lucide-react"
import { HelpMenu } from "@/components/help-menu"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"

interface SiteHeaderProps {
  title?: string
  onOpenSettings: () => void
}

export function SiteHeader({ title = "Igazoláskezelő", onOpenSettings }: SiteHeaderProps) {
  const version = process.env.NEXT_PUBLIC_APP_VERSION
  
  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center justify-between gap-1 px-4 lg:gap-2 lg:px-6">
        <div className="flex items-center gap-1 lg:gap-2">
          <SidebarTrigger className="-ml-1 hidden md:inline-flex" />
          <Separator
            orientation="vertical"
            className="mx-2 hidden data-[orientation=vertical]:h-4 md:block"
          />
          <h1 className="min-w-0 truncate text-base font-medium">{title}</h1>
          {version && <span className="ml-2 hidden text-xs text-muted-foreground sm:inline">| {version}</span>}
        </div>
        <div className="flex items-center">
          <HelpMenu />
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Beállítások"
            onClick={onOpenSettings}
            className="hidden md:inline-flex"
          >
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  )
}
