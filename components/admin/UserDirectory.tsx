"use client"

import { useDeferredValue, useEffect, useMemo, useState } from "react"
import { KeyRound, MoreHorizontal, Search, ShieldCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { apiClient } from "@/lib/api"
import type { Osztaly, Profile } from "@/lib/types"
import { AdminEmpty, AdminList, AdminSection } from "./admin-ui"
import { PasswordManagement } from "./PasswordManagement"
import { PermissionsManagement } from "./PermissionsManagement"

const PAGE_SIZE = 25

type RoleFilter = "all" | "student" | "teacher" | "superuser" | "none"

const normalize = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("hu-HU")

const displayName = (profile: Profile) =>
  `${profile.user.last_name || ""} ${profile.user.first_name || ""}`.trim() || profile.user.username

export function UserDirectory({ classes }: { classes: Osztaly[] }) {
  const [profiles, setProfiles] = useState<Profile[] | null>(null)
  const [error, setError] = useState(false)
  const [search, setSearch] = useState("")
  const [role, setRole] = useState<RoleFilter>("all")
  const [classId, setClassId] = useState("all")
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [passwordUser, setPasswordUser] = useState<Profile | null>(null)
  const [permissionUser, setPermissionUser] = useState<Profile | null>(null)
  const query = useDeferredValue(normalize(search.trim()))

  const load = async () => {
    try {
      setProfiles(await apiClient.listProfiles())
      setError(false)
    } catch (err) {
      console.error("Failed to load users:", err)
      setError(true)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  // Which classes each user teaches, by user id
  const teaches = useMemo(() => {
    const map = new Map<number, string[]>()
    for (const osztaly of classes) {
      for (const teacher of osztaly.osztalyfonokok) {
        map.set(teacher.id, [...(map.get(teacher.id) || []), osztaly.nev])
      }
    }
    return map
  }, [classes])

  const filtered = useMemo(() => {
    const selectedClass = classes.find((osztaly) => String(osztaly.id) === classId)
    return (profiles || [])
      .filter((profile) => {
        const isTeacher = teaches.has(profile.user.id)
        if (role === "student" && !profile.osztalyom) return false
        if (role === "teacher" && !isTeacher) return false
        if (role === "superuser" && !profile.is_superuser) return false
        if (role === "none" && (profile.osztalyom || isTeacher)) return false
        if (
          selectedClass &&
          profile.osztalyom?.id !== selectedClass.id &&
          !teaches.get(profile.user.id)?.includes(selectedClass.nev)
        ) return false
        return !query || normalize(`${displayName(profile)} ${profile.user.username} ${profile.user.email || ""}`).includes(query)
      })
      .sort((a, b) => displayName(a).localeCompare(displayName(b), "hu"))
  }, [profiles, classes, classId, role, query, teaches])

  const resetPage = () => setVisible(PAGE_SIZE)
  // Older backends don't send this flag; hide the filter instead of showing an always empty one
  const knowsSuperusers = profiles?.some((profile) => typeof profile.is_superuser === "boolean")

  return (
    <AdminSection
      title="Felhasználók"
      description="Keresd meg a felhasználót, majd a sor végén kezeld a jelszavát vagy a jogosultságát."
    >
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_11rem_11rem]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            value={search}
            onChange={(event) => { setSearch(event.target.value); resetPage() }}
            placeholder="Név, felhasználónév vagy e-mail"
            aria-label="Felhasználó keresése"
            className="pl-9"
          />
        </div>
        <Select value={role} onValueChange={(value) => { setRole(value as RoleFilter); resetPage() }}>
          <SelectTrigger className="w-full" aria-label="Szerepkör"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Minden szerepkör</SelectItem>
            <SelectItem value="student">Diákok</SelectItem>
            <SelectItem value="teacher">Osztályfőnökök</SelectItem>
            {knowsSuperusers && <SelectItem value="superuser">Adminisztrátorok</SelectItem>}
            <SelectItem value="none">Osztály nélkül</SelectItem>
          </SelectContent>
        </Select>
        <Select value={classId} onValueChange={(value) => { setClassId(value); resetPage() }}>
          <SelectTrigger className="w-full" aria-label="Osztály"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Minden osztály</SelectItem>
            {classes.map((osztaly) => (
              <SelectItem key={osztaly.id} value={String(osztaly.id)}>{osztaly.nev}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {error ? (
        <div className="border-y py-10">
          <p className="font-medium">Nem sikerült betölteni a felhasználókat</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => void load()}>Újrapróbálom</Button>
        </div>
      ) : !profiles ? (
        <AdminList>
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="py-3"><Skeleton className="h-9 w-full" /></div>
          ))}
        </AdminList>
      ) : filtered.length === 0 ? (
        <AdminList><AdminEmpty title="Nincs találat" hint="Próbálj rövidebb keresést vagy másik szűrőt." /></AdminList>
      ) : (
        <>
          <AdminList>
            {filtered.slice(0, visible).map((profile) => {
              const taught = teaches.get(profile.user.id)
              return (
                <div key={profile.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-2.5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1.4fr)_minmax(0,1fr)_auto]">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{displayName(profile)}</p>
                    <p className="truncate text-sm text-muted-foreground">{profile.user.username}</p>
                  </div>
                  <p className="hidden truncate text-sm text-muted-foreground md:block">{profile.user.email || "Nincs e-mail-cím"}</p>
                  <div className="col-start-1 row-start-2 flex flex-wrap items-center gap-1.5 text-sm md:col-start-auto md:row-start-auto">
                    {profile.osztalyom && !taught?.includes(profile.osztalyom.nev) && <span>{profile.osztalyom.nev}</span>}
                    {taught && <span>Osztályfőnök: {taught.join(", ")}</span>}
                    {!profile.osztalyom && !taught && <span className="text-muted-foreground">Nincs osztálya</span>}
                    {profile.is_superuser && <Badge variant="purple">Adminisztrátor</Badge>}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" aria-label={`Műveletek: ${displayName(profile)}`} className="row-span-2 md:row-span-1">
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => setPasswordUser(profile)}>
                        <KeyRound aria-hidden="true" /> Új jelszó
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => setPermissionUser(profile)}>
                        <ShieldCheck aria-hidden="true" /> Jogosultság
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )
            })}
          </AdminList>
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
            <span>{Math.min(visible, filtered.length)} / {filtered.length} felhasználó</span>
            {visible < filtered.length && (
              <Button variant="outline" size="sm" onClick={() => setVisible((count) => count + PAGE_SIZE)}>Továbbiak</Button>
            )}
          </div>
        </>
      )}

      {passwordUser && (
        <PasswordManagement
          key={`password-${passwordUser.id}`}
          user={passwordUser}
          isOpen
          onOpenChange={(open) => { if (!open) setPasswordUser(null) }}
        />
      )}
      {permissionUser && (
        <PermissionsManagement
          key={`permissions-${permissionUser.id}`}
          user={permissionUser}
          isOpen
          onOpenChange={(open) => {
            if (open) return
            setPermissionUser(null)
            void load()
          }}
        />
      )}
    </AdminSection>
  )
}
