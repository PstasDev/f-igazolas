"use client"

import { useEffect, useState } from "react"
import { Clapperboard, Users } from "lucide-react"
import { toast } from "sonner"
import { reportProblem } from "@/lib/problem"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { apiClient } from "@/lib/api"
import type { Osztaly, User } from "@/lib/types"
import { AdminEmpty, AdminList, AdminSection } from "./admin-ui"
import { TeacherAssignment } from "./TeacherAssignment"

type ClassStats = Awaited<ReturnType<typeof apiClient.getClassesOverviewStats>>["classes"][number]

const teacherName = (teacher: User) =>
  `${teacher.last_name || ""} ${teacher.first_name || ""}`.trim() || teacher.username

export function ClassDirectory({ classes, onChanged }: { classes: Osztaly[]; onChanged: () => Promise<void> }) {
  const [stats, setStats] = useState<Map<number, ClassStats>>(new Map())
  const [selected, setSelected] = useState<Osztaly | null>(null)
  const [confirmSync, setConfirmSync] = useState(false)
  const [syncing, setSyncing] = useState(false)

  useEffect(() => {
    // Extra columns only: the class list stays usable without them
    apiClient.getClassesOverviewStats()
      .then((response) => setStats(new Map(response.classes.map((item) => [item.id, item]))))
      .catch((err) => console.error("Failed to load class stats:", err))
  }, [])

  const sync = async () => {
    setSyncing(true)
    try {
      await apiClient.manualFullFTVSync()
      toast.success("Az FTV-szinkronizálás befejeződött")
    } catch (err) {
      console.error("FTV sync failed:", err)
      reportProblem("Az FTV-szinkronizálás nem sikerült. Próbáld újra később.", err)
    } finally {
      setSyncing(false)
    }
  }

  return (
    <AdminSection
      title="Osztályok"
      description="Az osztályok osztályfőnökei és a rájuk váró igazolások."
      actions={
        <Button variant="outline" size="sm" onClick={() => setConfirmSync(true)} disabled={syncing}>
          {syncing ? <Spinner className="size-4" /> : <Clapperboard className="size-4" aria-hidden="true" />}
          {syncing ? "Szinkronizálás…" : "F tagozat szinkronizálása (FTV)"}
        </Button>
      }
    >
      <AdminList>
        {classes.length === 0 && <AdminEmpty title="Még nincs osztály" />}
        {classes.map((osztaly) => {
          const item = stats.get(osztaly.id)
          return (
            <div key={osztaly.id} className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-3">
              <p className="text-xl font-semibold tabular-nums">{osztaly.nev}</p>
              <div className="min-w-0">
                <p className={osztaly.osztalyfonokok.length ? "font-medium" : "font-medium text-orange-600 dark:text-orange-400"}>
                  {osztaly.osztalyfonokok.length ? osztaly.osztalyfonokok.map(teacherName).join(", ") : "Nincs osztályfőnöke"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {osztaly.tanulok.length} diák
                  {item && <> · {item.pending_count ? `${item.pending_count} igazolás vár elbírálásra` : "nincs függő igazolás"}</>}
                </p>
              </div>
              <Button size="sm" variant="ghost" onClick={() => setSelected(osztaly)} aria-label={`${osztaly.nev} osztályfőnökei`}>
                <Users className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Osztályfőnökök</span>
              </Button>
            </div>
          )
        })}
      </AdminList>

      {selected && (
        <TeacherAssignment
          classId={selected.id}
          className={selected.nev}
          isOpen
          onOpenChange={(open) => {
            if (open) return
            setSelected(null)
            void onChanged()
          }}
        />
      )}

      <AlertDialog open={confirmSync} onOpenChange={setConfirmSync}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Elindítod a teljes FTV-szinkronizálást?</AlertDialogTitle>
            <AlertDialogDescription>
              Minden F tagozatos osztály forgatási igazolásai frissülnek. Ez néhány percig is eltarthat.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Mégse</AlertDialogCancel>
            <AlertDialogAction onClick={() => void sync()}>Szinkronizálás</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminSection>
  )
}
