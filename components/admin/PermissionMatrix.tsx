"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Input } from "@/components/ui/input"
import { apiClient } from "@/lib/api"
import { IconAlertCircle, IconCheck, IconX, IconDownload } from "@tabler/icons-react"
import { cn } from "@/lib/utils"
import { AdminSection } from "./admin-ui"

interface ClassInfo {
  id: number
  name?: string
  nev?: string
  tagozat: string
  kezdes_eve: number
}

interface IgazolasTipusInfo {
  id: number
  nev: string
  leiras: string
  beleszamit: boolean
  iskolaerdeku: boolean
  available_tagozat?: string | null
}

interface PermissionMatrixData {
  classes: ClassInfo[]
  types: IgazolasTipusInfo[]
  matrix: Record<number, Record<number, boolean>>
}

const classLabel = (cls: ClassInfo) => cls.name || cls.nev || `${cls.kezdes_eve}${cls.tagozat}`

export function PermissionMatrix() {
  const [data, setData] = useState<PermissionMatrixData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [pendingChanges, setPendingChanges] = useState<Array<{ class_id: number; type_id: number; allowed: boolean }>>([])
  const [saving, setSaving] = useState(false)

  const fetchMatrix = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.getPermissionMatrix() as unknown as PermissionMatrixData
      setData(response)
      setPendingChanges([])
    } catch (err: unknown) {
      console.error('Permission matrix fetch error:', err)
      const error = err as { response?: { data?: { detail?: string } }; message?: string }
      setError(error.response?.data?.detail || 'Nem sikerült betölteni a jogosultságokat.')
    } finally {
      setLoading(false)
    }
  }

  const togglePermission = (classId: number, typeId: number) => {
    if (!data) return
    const targetClass = data.classes.find(cls => cls.id === classId)
    const targetType = data.types.find(type => type.id === typeId)
    if (targetClass && targetType?.available_tagozat && targetType.available_tagozat !== targetClass.tagozat) return

    const currentAllowed = data.matrix[classId]?.[typeId] ?? true
    const newAllowed = !currentAllowed

    // Update local state immediately for responsiveness
    setData({
      ...data,
      matrix: {
        ...data.matrix,
        [classId]: {
          ...data.matrix[classId],
          [typeId]: newAllowed
        }
      }
    })

    // Track pending change
    setPendingChanges(prev => {
      const existing = prev.findIndex(c => c.class_id === classId && c.type_id === typeId)
      if (existing >= 0) {
        const updated = [...prev]
        updated[existing] = { class_id: classId, type_id: typeId, allowed: newAllowed }
        return updated
      }
      return [...prev, { class_id: classId, type_id: typeId, allowed: newAllowed }]
    })
  }

  const savePendingChanges = async () => {
    if (pendingChanges.length === 0) return

    setSaving(true)
    setError(null)
    try {
      await apiClient.bulkUpdatePermissions({ updates: pendingChanges })
      setPendingChanges([])
      await fetchMatrix()
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } }
      setError(error.response?.data?.detail || 'Nem sikerült menteni a módosításokat.')
    } finally {
      setSaving(false)
    }
  }

  const exportToCSV = () => {
    if (!data) return

    const headers = ['Osztály', ...data.types.map(t => t.nev)]
    const rows = data.classes.map(cls => {
      const row = [cls.name || cls.nev || `${cls.kezdes_eve}${cls.tagozat}`]
      data.types.forEach(type => {
        const allowed = data.matrix[cls.id]?.[type.id] ?? true
        row.push(allowed ? 'Engedélyezve' : 'Letiltva')
      })
      return row
    })

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `igazolastipus-jogok-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  useEffect(() => {
    fetchMatrix()
  }, [])

  if (loading && !data) {
    return <div className="flex justify-center py-12"><Spinner className="size-6" /></div>
  }

  if (!data) {
    return (
      <Alert variant="destructive">
        <IconAlertCircle className="h-4 w-4" />
        <AlertDescription>{error || 'Nem sikerült betölteni a jogosultságokat.'}</AlertDescription>
      </Alert>
    )
  }

  // Filter classes based on search
  const filteredClasses = data.classes.filter(cls => 
    (cls.name || cls.nev || `${cls.kezdes_eve}${cls.tagozat}`).toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <AdminSection
      title="Melyik osztály mit használhat?"
      description="Kattints egy cellára a váltáshoz. A letiltott típust az osztály diákjai nem választhatják."
      actions={
        <Button onClick={exportToCSV} variant="outline" size="sm">
          <IconDownload className="h-4 w-4" />
          CSV
        </Button>
      }
    >
      {error && (
        <Alert variant="destructive">
          <IconAlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {(data.classes.length > 8 || searchTerm) && (
        <Input
          placeholder="Osztály keresése"
          aria-label="Osztály keresése"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-xs"
        />
      )}

          {/* Matrix Table */}
          <div className="border-y">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th scope="col" className="sticky left-0 z-10 min-w-40 bg-background py-2 pr-4 text-left font-medium text-muted-foreground">Típus</th>
                    {filteredClasses.map(cls => (
                      <th key={cls.id} scope="col" className="min-w-14 px-1 py-2 text-center font-semibold">{classLabel(cls)}</th>
                    ))}
                    <th className="w-full" aria-hidden="true" />
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.types.map(type => (
                    <tr key={type.id}>
                      <th scope="row" className="sticky left-0 z-10 bg-background py-1 pr-4 text-left font-medium">
                        {type.nev}
                        {type.available_tagozat && <span className="block text-xs font-normal text-muted-foreground">csak {type.available_tagozat} tagozat</span>}
                      </th>
                      {filteredClasses.map(cls => {
                        const allowed = data.matrix[cls.id]?.[type.id] ?? true
                        const sectionRestricted = Boolean(type.available_tagozat && type.available_tagozat !== cls.tagozat)
                        const hasPendingChange = pendingChanges.some(c => c.class_id === cls.id && c.type_id === type.id)
                        return (
                          <td key={cls.id} className="px-1 py-1 text-center">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={allowed && !sectionRestricted}
                              onClick={() => togglePermission(cls.id, type.id)}
                              disabled={sectionRestricted}
                              aria-label={`${classLabel(cls)}, ${type.nev}`}
                              title={sectionRestricted ? `Csak ${type.available_tagozat} tagozatú osztályok használhatják` : allowed ? 'Engedélyezve' : 'Letiltva'}
                              className={cn(
                                "mx-auto flex size-10 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                sectionRestricted ? "cursor-not-allowed text-muted-foreground/40"
                                  : allowed ? "bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-950 dark:text-green-300 dark:hover:bg-green-900"
                                  : "bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-950 dark:text-red-300 dark:hover:bg-red-900",
                                hasPendingChange && "ring-2 ring-foreground"
                              )}
                            >
                              {allowed && !sectionRestricted ? <IconCheck className="size-5" /> : <IconX className="size-5" />}
                            </button>
                          </td>
                        )
                      })}
                      <td aria-hidden="true" />
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

      {pendingChanges.length > 0 && (
        <div role="status" className="sticky bottom-24 z-30 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-popover p-3 pl-4 shadow-lg md:bottom-4">
          <span className="text-sm font-medium">{pendingChanges.length} mentetlen módosítás</span>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => void fetchMatrix()} disabled={saving}>Elvetés</Button>
            <Button size="sm" onClick={() => void savePendingChanges()} disabled={saving}>
              {saving && <Spinner className="size-4" />}
              Mentés
            </Button>
          </div>
        </div>
      )}
    </AdminSection>
  )
}
