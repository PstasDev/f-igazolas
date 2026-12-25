"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Spinner } from "@/components/ui/spinner"
import { apiClient } from "@/lib/api"
import { useRole } from "@/app/context/RoleContext"
import type { TanevRendje, Override, TanitasiSzunet, Osztaly } from "@/lib/types"
import { IconAlertCircle, IconArchive, IconCalendar, IconChartBar, IconEdit, IconListCheck, IconPlus, IconSchool, IconSpeakerphone, IconTrash, IconUsers } from "@tabler/icons-react"
import { toast } from "sonner"
import { reportProblem } from "@/lib/problem"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { AdminEmpty, AdminList, AdminSection } from "@/components/admin/admin-ui"
import { ClassDirectory } from "@/components/admin/ClassDirectory"
import { UserDirectory } from "@/components/admin/UserDirectory"
import { LoginStatistics } from "@/components/admin/LoginStatistics"
import { ClassActivityHeatmap } from "@/components/admin/ClassActivityHeatmap"
import { ApprovalRatesAnalytics } from "@/components/admin/ApprovalRatesAnalytics"

import { PermissionMatrix } from "@/components/admin/PermissionMatrix"
import { IgazolasTypeImport } from "@/components/admin/IgazolasTypeImport"
import { AcademicYearArchival } from "@/components/admin/AcademicYearArchival"
import { ChangeNoteManagement } from "@/components/admin/ChangeNoteManagement"

type BreakType = 'oszi' | 'teli' | 'tavaszi' | 'nyari' | 'erettsegi' | 'digitalis' | 'egyeb';

const BREAK_TYPE_LABELS: Record<BreakType, string> = {
  oszi: 'Őszi szünet',
  teli: 'Téli szünet',
  tavaszi: 'Tavaszi szünet',
  nyari: 'Nyári szünet',
  erettsegi: 'Érettségi időszak',
  digitalis: 'Digitális oktatás',
  egyeb: 'Egyéb',
}

const BREAK_TYPE_DOTS: Record<BreakType, string> = {
  oszi: 'bg-orange-500',
  teli: 'bg-sky-500',
  tavaszi: 'bg-pink-500',
  nyari: 'bg-yellow-500',
  erettsegi: 'bg-violet-500',
  digitalis: 'bg-cyan-500',
  egyeb: 'bg-neutral-500',
}

const SECTIONS = [
  { group: 'Emberek', items: [
    { id: 'users', label: 'Felhasználók', icon: IconUsers },
    { id: 'classes', label: 'Osztályok', icon: IconSchool },
  ] },
  { group: 'Beállítások', items: [
    { id: 'types', label: 'Igazolástípusok', icon: IconListCheck },
    { id: 'calendar', label: 'Tanév rendje', icon: IconCalendar },
    { id: 'notes', label: 'Közlemények', icon: IconSpeakerphone },
  ] },
  { group: 'Áttekintés', items: [
    { id: 'stats', label: 'Statisztika', icon: IconChartBar },
    { id: 'archive', label: 'Tanévzárás', icon: IconArchive },
  ] },
] as const

type SectionId = (typeof SECTIONS)[number]['items'][number]['id']

const SECTION_STORAGE_KEY = 'admin-section'

/** Today as yyyy-MM-dd in local time, comparable with the API's date strings */
const today = () => format(new Date(), 'yyyy-MM-dd')
const formatDay = (date: string) => format(new Date(`${date}T00:00:00`), 'yyyy. MM. dd.')

export function AdminView() {
  const { user } = useRole()
  const [matrixVersion, setMatrixVersion] = useState(0)
  const [section, setSection] = useState<SectionId>(() => {
    const saved = typeof window === 'undefined' ? null : window.sessionStorage.getItem(SECTION_STORAGE_KEY)
    return SECTIONS.flatMap((group) => group.items.map((item) => item.id)).find((id) => id === saved) || 'users'
  })
  const [schedule, setSchedule] = useState<TanevRendje | null>(null)
  const [classes, setClasses] = useState<Osztaly[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Override dialog state
  const [overrideDialogOpen, setOverrideDialogOpen] = useState(false)
  const [editingOverride, setEditingOverride] = useState<Override | null>(null)
  const [overrideForm, setOverrideForm] = useState({
    date: '',
    is_required: true,
    class_id: null as number | null,
    reason: '',
  })
  
  // School break dialog state
  const [breakDialogOpen, setBreakDialogOpen] = useState(false)
  const [editingBreak, setEditingBreak] = useState<TanitasiSzunet | null>(null)
  const [breakForm, setBreakForm] = useState({
    type: 'oszi' as BreakType,
    name: '',
    from_date: '',
    to_date: '',
    description: '',
  })
  
  // Delete confirmation dialogs
  const [deleteOverrideDialogOpen, setDeleteOverrideDialogOpen] = useState(false)
  const [overrideToDelete, setOverrideToDelete] = useState<Override | null>(null)
  const [deleteBreakDialogOpen, setDeleteBreakDialogOpen] = useState(false)
  const [breakToDelete, setBreakToDelete] = useState<TanitasiSzunet | null>(null)

  const openSection = (id: SectionId) => {
    setSection(id)
    window.sessionStorage.setItem(SECTION_STORAGE_KEY, id)
  }

  // Load data
  const loadData = async (silent = false) => {
    try {
      if (!silent) setLoading(true)
      setError(null)
      
      const now = new Date()
      const currentYear = now.getFullYear()
      const startYear = now.getMonth() >= 8 ? currentYear : currentYear - 1
      const fromDate = `${startYear}-09-01`
      const toDate = `${startYear + 1}-08-31`
      
      const [scheduleData, classesData] = await Promise.all([
        apiClient.getTanevRendje(fromDate, toDate),
        apiClient.listOsztaly()
      ])
      
      setSchedule(scheduleData)
      setClasses([...classesData].sort((a, b) => a.nev.localeCompare(b.nev, 'hu')))
    } catch (err) {
      console.error('Failed to load data:', err)
      setError('Nem sikerült betölteni az adminisztrációs adatokat.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user?.isSuperuser) {
      loadData()
    }
  }, [user])

  // Override CRUD
  const openOverrideDialog = (override?: Override) => {
    if (override) {
      setEditingOverride(override)
      setOverrideForm({
        date: override.date,
        is_required: override.is_required,
        class_id: override.class_id,
        reason: override.reason || '',
      })
    } else {
      setEditingOverride(null)
      setOverrideForm({
        date: '',
        is_required: true,
        class_id: null,
        reason: '',
      })
    }
    setOverrideDialogOpen(true)
  }

  const saveOverride = async () => {
    if (!overrideForm.date) {
      toast.error('Add meg a kivétel dátumát.')
      return
    }
    try {
      if (editingOverride) {
        // When updating, explicitly include class_id to ensure backend receives it
        await apiClient.updateGlobalOverride(editingOverride.id, {
          date: overrideForm.date,
          is_required: overrideForm.is_required,
          class_id: overrideForm.class_id,
          reason: overrideForm.reason,
        })
      } else {
        await apiClient.createGlobalOverride(overrideForm)
      }
      
      setOverrideDialogOpen(false)
      await loadData(true)
    } catch (err) {
      console.error('Failed to save override:', err)
      reportProblem('Nem sikerült menteni a kivételt.', err)
    }
  }

  const confirmDeleteOverride = (override: Override) => {
    setOverrideToDelete(override)
    setDeleteOverrideDialogOpen(true)
  }

  const deleteOverride = async () => {
    if (!overrideToDelete) return
    
    try {
      await apiClient.deleteGlobalOverride(overrideToDelete.id)
      setDeleteOverrideDialogOpen(false)
      setOverrideToDelete(null)
      await loadData(true)
    } catch (err) {
      console.error('Failed to delete override:', err)
      reportProblem('Nem sikerült törölni a kivételt.', err)
    }
  }

  // School Break CRUD
  const openBreakDialog = (szunet?: TanitasiSzunet) => {
    if (szunet) {
      setEditingBreak(szunet)
      setBreakForm({
        type: szunet.type,
        name: szunet.name || '',
        from_date: szunet.from_date,
        to_date: szunet.to_date,
        description: szunet.description || '',
      })
    } else {
      setEditingBreak(null)
      setBreakForm({
        type: 'oszi',
        name: '',
        from_date: '',
        to_date: '',
        description: '',
      })
    }
    setBreakDialogOpen(true)
  }

  const saveBreak = async () => {
    if (!breakForm.from_date || !breakForm.to_date) {
      toast.error('Add meg a kezdő és a záró dátumot.')
      return
    }
    if (breakForm.to_date < breakForm.from_date) {
      toast.error('A záró dátum nem lehet korábbi a kezdőnél.')
      return
    }
    try {
      if (editingBreak) {
        await apiClient.updateTanitasiSzunet(editingBreak.id, breakForm)
      } else {
        await apiClient.createTanitasiSzunet(breakForm)
      }
      
      setBreakDialogOpen(false)
      await loadData(true)
    } catch (err) {
      console.error('Failed to save break:', err)
      reportProblem('Nem sikerült menteni a szünetet.', err)
    }
  }

  const confirmDeleteBreak = (szunet: TanitasiSzunet) => {
    setBreakToDelete(szunet)
    setDeleteBreakDialogOpen(true)
  }

  const deleteBreak = async () => {
    if (!breakToDelete) return
    
    try {
      await apiClient.deleteTanitasiSzunet(breakToDelete.id)
      setDeleteBreakDialogOpen(false)
      setBreakToDelete(null)
      await loadData(true)
    } catch (err) {
      console.error('Failed to delete break:', err)
      reportProblem('Nem sikerült törölni a szünetet.', err)
    }
  }

  if (!user?.isSuperuser) {
    return (
      <Alert variant="destructive">
        <IconAlertCircle className="h-4 w-4" />
        <AlertDescription>Nincs jogosultságod az adminisztrációs funkciókhoz.</AlertDescription>
      </Alert>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spinner className="w-8 h-8" />
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <IconAlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  const breaks = [...(schedule?.tanitasi_szunetek || [])].sort((a, b) => a.from_date.localeCompare(b.from_date))
  const overrides = [...(schedule?.overrides || [])].sort((a, b) => a.date.localeCompare(b.date))

  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-10">
      <Select value={section} onValueChange={(value) => openSection(value as SectionId)}>
        <SelectTrigger className="w-full lg:hidden" aria-label="Adminisztrációs terület">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SECTIONS.map(({ group, items }) => (
            <SelectGroup key={group}>
              <SelectLabel>{group}</SelectLabel>
              {items.map((item) => <SelectItem key={item.id} value={item.id}>{item.label}</SelectItem>)}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>

      <nav aria-label="Adminisztráció" className="hidden self-start lg:sticky lg:top-6 lg:block">
        {SECTIONS.map(({ group, items }) => (
          <div key={group} className="mb-5">
            <p className="mb-1 px-2.5 text-xs text-muted-foreground">{group}</p>
            {items.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => openSection(id)}
                aria-current={section === id ? 'page' : undefined}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  section === id ? 'bg-accent font-medium text-foreground' : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className="min-w-0">
        {section === 'users' && <UserDirectory classes={classes} />}

        {section === 'classes' && (
          <ClassDirectory
            classes={classes}
            onChanged={() => loadData(true)}
          />
        )}

        {section === 'types' && (
          <div className="space-y-12">
            <PermissionMatrix key={matrixVersion} />
            <IgazolasTypeImport onImported={() => setMatrixVersion((version) => version + 1)} />
          </div>
        )}

        {section === 'calendar' && (
          <div className="space-y-12">
            <AdminSection
              title="Tanítási szünetek"
              description="Minden osztályra vonatkoznak. A szünetre eső igazolások nem jelennek meg a listákban."
              actions={
                <Button size="sm" onClick={() => openBreakDialog()}>
                  <IconPlus className="size-4" />
                  Új szünet
                </Button>
              }
            >
              <AdminList>
                {breaks.length === 0 && <AdminEmpty title="Még nincs szünet ebben a tanévben" hint="Vedd fel az őszi, téli és tavaszi szünetet, hogy a naptár pontos legyen." />}
                {breaks.map((szunet) => (
                  <div key={szunet.id} className={cn('grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 py-3 sm:grid-cols-[13rem_minmax(0,1fr)_auto]', szunet.to_date < today() && 'text-muted-foreground')}>
                    <p className="text-sm tabular-nums sm:text-base">
                      {formatDay(szunet.from_date)} – {formatDay(szunet.to_date).slice(szunet.from_date.slice(0, 4) === szunet.to_date.slice(0, 4) ? 6 : 0)}
                    </p>
                    <div className="col-start-1 min-w-0 sm:col-start-auto">
                      <p className="flex items-center gap-2 font-medium">
                        <span className={cn('size-2 shrink-0 rounded-full', BREAK_TYPE_DOTS[szunet.type])} aria-hidden="true" />
                        <span className="break-words">{szunet.name || BREAK_TYPE_LABELS[szunet.type]}</span>
                        {szunet.from_date <= today() && today() <= szunet.to_date && <Badge variant="secondary">Most tart</Badge>}
                      </p>
                      {szunet.description && <p className="break-words text-sm text-muted-foreground">{szunet.description}</p>}
                    </div>
                    <div className="col-start-2 row-span-2 row-start-1 flex sm:col-start-auto sm:row-span-1 sm:row-start-auto">
                      <Button size="icon" variant="ghost" onClick={() => openBreakDialog(szunet)} aria-label="Szünet szerkesztése"><IconEdit className="size-4" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => confirmDeleteBreak(szunet)} aria-label="Szünet törlése"><IconTrash className="size-4" /></Button>
                    </div>
                  </div>
                ))}
              </AdminList>
            </AdminSection>

            <AdminSection
              title="Kivételek"
              description="Egy-egy nap, amely eltér a szokásos rendtől: például szombati munkanap vagy osztálykirándulás."
              actions={
                <Button size="sm" onClick={() => openOverrideDialog()}>
                  <IconPlus className="size-4" />
                  Új kivétel
                </Button>
              }
            >
              <AdminList>
                {overrides.length === 0 && <AdminEmpty title="Nincs kivétel ebben a tanévben" />}
                {overrides.map((override) => (
                  <div key={override.id} className={cn('grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 py-3 sm:grid-cols-[13rem_minmax(0,1fr)_auto]', override.date < today() && 'text-muted-foreground')}>
                    <p className="text-sm tabular-nums sm:text-base">{formatDay(override.date)}</p>
                    <div className="col-start-1 min-w-0 sm:col-start-auto">
                      <p className="font-medium">
                        {override.is_required ? 'Kötelező a jelenlét' : 'Nem kötelező a jelenlét'} · {override.class_name || 'minden osztály'}
                      </p>
                      {override.reason && <p className="break-words text-sm text-muted-foreground">{override.reason}</p>}
                    </div>
                    <div className="col-start-2 row-span-2 row-start-1 flex sm:col-start-auto sm:row-span-1 sm:row-start-auto">
                      <Button size="icon" variant="ghost" onClick={() => openOverrideDialog(override)} aria-label="Kivétel szerkesztése"><IconEdit className="size-4" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => confirmDeleteOverride(override)} aria-label="Kivétel törlése"><IconTrash className="size-4" /></Button>
                    </div>
                  </div>
                ))}
              </AdminList>
            </AdminSection>
          </div>
        )}

        {section === 'notes' && <ChangeNoteManagement />}

        {section === 'stats' && (
          <div className="space-y-12">
            <LoginStatistics />
            <ApprovalRatesAnalytics />
            <ClassActivityHeatmap />
          </div>
        )}

        {section === 'archive' && <AcademicYearArchival />}
      </div>

      {/* Override Dialog */}
      <Dialog open={overrideDialogOpen} onOpenChange={setOverrideDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingOverride ? 'Kivétel szerkesztése' : 'Új kivétel'}
            </DialogTitle>
            <DialogDescription>
              Kivétel létrehozása az alapértelmezett tanítási rend alól
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="override-date">Dátum</Label>
              <Input
                id="override-date"
                type="date"
                value={overrideForm.date}
                onChange={(e) => setOverrideForm({ ...overrideForm, date: e.target.value })}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="override-required"
                checked={overrideForm.is_required}
                onCheckedChange={(checked) => setOverrideForm({ ...overrideForm, is_required: checked })}
              />
              <Label htmlFor="override-required">
                Jelenléti kötelezettség {overrideForm.is_required ? '(Kötelező)' : '(Nem kötelező)'}
              </Label>
            </div>

            <div className="space-y-2">
              <Label htmlFor="override-class">Osztály</Label>
              <Select
                value={overrideForm.class_id?.toString() || 'all'}
                onValueChange={(value) => setOverrideForm({ ...overrideForm, class_id: value === 'all' ? null : parseInt(value) })}
              >
                <SelectTrigger id="override-class">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Minden osztály</SelectItem>
                  {classes.map((osztaly) => (
                    <SelectItem key={osztaly.id} value={osztaly.id.toString()}>
                      {osztaly.nev}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="override-reason">Indoklás</Label>
              <Textarea
                id="override-reason"
                value={overrideForm.reason}
                onChange={(e) => setOverrideForm({ ...overrideForm, reason: e.target.value })}
                placeholder="Miért van szükség erre a kivételre?"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOverrideDialogOpen(false)}>
              Mégse
            </Button>
            <Button onClick={saveOverride}>
              Mentés
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* School Break Dialog */}
      <Dialog open={breakDialogOpen} onOpenChange={setBreakDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingBreak ? 'Szünet szerkesztése' : 'Új szünet'}
            </DialogTitle>
            <DialogDescription>
              Tanítási szünet létrehozása vagy módosítása
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="break-type">Típus</Label>
              <Select
                value={breakForm.type}
                onValueChange={(value) => setBreakForm({ ...breakForm, type: value as BreakType })}
              >
                <SelectTrigger id="break-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(BREAK_TYPE_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="break-name">Név (opcionális)</Label>
              <Input
                id="break-name"
                value={breakForm.name}
                onChange={(e) => setBreakForm({ ...breakForm, name: e.target.value })}
                placeholder="pl. Téli szünet"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="break-from">Kezdő dátum</Label>
                <Input
                  id="break-from"
                  type="date"
                  value={breakForm.from_date}
                  onChange={(e) => setBreakForm({ ...breakForm, from_date: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="break-to">Záró dátum</Label>
                <Input
                  id="break-to"
                  type="date"
                  value={breakForm.to_date}
                  onChange={(e) => setBreakForm({ ...breakForm, to_date: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="break-description">Leírás (opcionális)</Label>
              <Textarea
                id="break-description"
                value={breakForm.description}
                onChange={(e) => setBreakForm({ ...breakForm, description: e.target.value })}
                placeholder="További információk a szünetről..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setBreakDialogOpen(false)}>
              Mégse
            </Button>
            <Button onClick={saveBreak}>
              Mentés
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Override Confirmation Dialog */}
      <AlertDialog open={deleteOverrideDialogOpen} onOpenChange={setDeleteOverrideDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Biztosan törölni szeretnéd ezt a kivételt?</AlertDialogTitle>
            <AlertDialogDescription>
              Ez a művelet nem visszavonható. A kivétel végleg törlődik.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setOverrideToDelete(null)}>Mégse</AlertDialogCancel>
            <AlertDialogAction onClick={deleteOverride}>Törlés</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Break Confirmation Dialog */}
      <AlertDialog open={deleteBreakDialogOpen} onOpenChange={setDeleteBreakDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Biztosan törölni szeretnéd ezt a szünetet?</AlertDialogTitle>
            <AlertDialogDescription>
              Ez a művelet nem visszavonható. A tanítási szünet végleg törlődik.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setBreakToDelete(null)}>Mégse</AlertDialogCancel>
            <AlertDialogAction onClick={deleteBreak}>Törlés</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
