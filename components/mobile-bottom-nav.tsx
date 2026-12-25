"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { BookOpen, LogOut, MoreHorizontal, RotateCcw, Settings } from "lucide-react"
import { useRole } from "@/app/context/RoleContext"
import { useHelpActions } from "@/components/help-menu"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { cn } from "@/lib/utils"
import { getDashboardNavigation } from "@/components/dashboard-navigation"

interface MobileBottomNavProps {
  currentView: string
  onViewChange: (view: string) => void
  onOpenSettings: () => void
}

export function MobileBottomNav({ currentView, onViewChange, onOpenSettings }: MobileBottomNavProps) {
  const { user, logout } = useRole()
  const { guideHref, restartTours } = useHelpActions()
  const router = useRouter()
  const [moreOpen, setMoreOpen] = useState(false)
  const { primary, overflow } = getDashboardNavigation({
    isTeacher: user?.role === "teacher",
    isSuperuser: user?.isSuperuser || false,
  })
  const primaryAction = primary.find((item) => item.isPrimary)
  const regularPrimary = primary.filter((item) => !item.isPrimary)
  const orderedPrimary = primaryAction
    ? [...regularPrimary.slice(0, 2), primaryAction, ...regularPrimary.slice(2)]
    : primary
  const isOverflowActive = overflow.some((item) => item.url.slice(1) === currentView)

  const handleLogout = () => {
    setMoreOpen(false)
    logout()
    router.replace("/login")
  }

  const navigate = (url: string) => {
    onViewChange(url.replace(/^#/, ""))
    setMoreOpen(false)
  }

  return (
    <>
      <nav
        aria-label="Fő navigáció"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur supports-[backdrop-filter]:bg-background/85 md:hidden"
      >
        <div className={cn(
          "mx-auto grid h-16 w-full max-w-2xl items-stretch px-1",
          primaryAction ? "grid-cols-5" : "grid-cols-4"
        )}>
          {orderedPrimary.map((item) => {
            const isActive = currentView === item.url.slice(1)
            const Icon = item.icon

            if (item.isPrimary) {
              return (
                <div key={item.url} className="relative flex h-16 w-full min-w-0 justify-center">
                  <Button
                    type="button"
                    aria-label={item.title}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => navigate(item.url)}
                    className={cn(
                      "absolute -top-2 z-10 flex h-12 w-12 cursor-pointer touch-manipulation flex-col items-center justify-center gap-0 rounded-full border-4 border-background bg-gradient-to-br from-emerald-500 to-teal-600 p-0 text-white shadow-lg shadow-emerald-700/30 transition duration-150 hover:scale-105 hover:from-emerald-600 hover:to-teal-700 active:scale-95 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:from-emerald-500 dark:to-teal-500 dark:hover:from-emerald-400 dark:hover:to-teal-400",
                      isActive && "scale-105 ring-2 ring-emerald-300 shadow-xl shadow-emerald-500/50 dark:ring-emerald-200"
                    )}
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                    <span className="sr-only">{item.title}</span>
                  </Button>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute bottom-1 max-w-full truncate text-[9px] font-semibold leading-none",
                      isActive ? "text-emerald-800 dark:text-emerald-200" : "text-emerald-700 dark:text-emerald-300"
                    )}
                  >
                    Új
                  </span>
                </div>
              )
            }

            return (
              <Button
                key={item.url}
                type="button"
                variant="ghost"
                aria-label={item.title}
                aria-current={isActive ? "page" : undefined}
                onClick={() => navigate(item.url)}
                className={cn(
                  "h-16 w-full min-w-0 cursor-pointer flex-col gap-1 rounded-none px-0.5 py-1 text-[9px] leading-none transition-colors active:scale-95 touch-manipulation",
                  isActive ? "text-primary" : "text-muted-foreground",
                )}
              >
                <span className={cn(
                  "flex h-8 w-10 max-w-full items-center justify-center rounded-full transition-colors",
                  isActive && "bg-primary/10"
                )}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="block w-full min-w-0 truncate px-0.5 text-center">{item.mobileTitle}</span>
              </Button>
            )
          })}

          <Button
            type="button"
            variant="ghost"
            aria-label="További menüpontok"
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen(true)}
            className={cn(
              "h-16 w-full min-w-0 cursor-pointer flex-col gap-1 rounded-none px-0.5 py-1 text-[9px] leading-none transition-colors active:scale-95 touch-manipulation",
              isOverflowActive || moreOpen ? "text-primary" : "text-muted-foreground"
            )}
          >
            <span className={cn(
              "flex h-8 w-10 max-w-full items-center justify-center rounded-full transition-colors",
              (isOverflowActive || moreOpen) && "bg-primary/10"
            )}>
              <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="block w-full min-w-0 truncate px-0.5 text-center">Több</span>
          </Button>
        </div>
      </nav>

      <Drawer open={moreOpen} onOpenChange={setMoreOpen}>
        <DrawerContent className="max-h-[85dvh]">
          <DrawerHeader className="px-5 text-left">
            <DrawerTitle>Továbbiak</DrawerTitle>
            <DrawerDescription>Fiók és további menüpontok</DrawerDescription>
          </DrawerHeader>
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
            {user && (
              <div className="mb-3 rounded-lg bg-muted/60 px-3 py-2">
                <p className="truncate text-sm font-medium">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              </div>
            )}

            {overflow.map((item) => {
              const Icon = item.icon
              return (
                <Button
                  key={item.url}
                  type="button"
                  variant="ghost"
                  aria-current={currentView === item.url.slice(1) ? "page" : undefined}
                  onClick={() => navigate(item.url)}
                  className="w-full justify-start"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.title}
                </Button>
              )
            })}

            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setMoreOpen(false)
                onOpenSettings()
              }}
              className="w-full justify-start"
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
              Beállítások
            </Button>
            <Button asChild variant="ghost" className="w-full justify-start">
              <Link href={guideHref} target="_blank" onClick={() => setMoreOpen(false)}>
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Útmutató
              </Link>
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setMoreOpen(false)
                void restartTours()
              }}
              className="w-full justify-start"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Bevezető túra újraindítása
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={handleLogout}
              className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Kijelentkezés
            </Button>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  )
}
