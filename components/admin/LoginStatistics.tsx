"use client"

import { useState, useEffect } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Spinner } from "@/components/ui/spinner"
import { AlertCircle, ChevronDown } from "lucide-react"
import { AdminList, AdminSection } from "./admin-ui"
import { apiClient } from "@/lib/api"
import { format } from "date-fns"
import { hu } from "date-fns/locale"

interface Student {
  id: number
  name: string
  last_login: string | null
  login_count: number
}

interface ClassStats {
  class_id: number
  class_name: string
  total: number
  logged_in: number
  never_logged_in: number
  students: Student[]
}

interface LoginStats {
  summary: {
    total: number
    logged_in: number
    never_logged_in: number
  }
  per_class: ClassStats[]
}

export function LoginStatistics() {
  const [stats, setStats] = useState<LoginStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadStats = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.getStudentLoginStats()
      setStats(response)
    } catch (err: unknown) {
      const error = err as { detail?: string; message?: string }
      setError(error.detail || error.message || "Hiba a statisztikák betöltése közben")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadStats()
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (!stats) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>Nincs adat</AlertDescription>
      </Alert>
    )
  }

  const share = (part: number, total: number) => (total > 0 ? Math.round((part / total) * 100) : 0)

  return (
    <AdminSection
      title="Bejelentkezések"
      description={`${stats.summary.total} diákból ${stats.summary.logged_in} már belépett (${share(stats.summary.logged_in, stats.summary.total)}%), ${stats.summary.never_logged_in} még soha.`}
    >
      <AdminList>
        {stats.per_class.map((item) => {
          const missing = item.students.filter((student) => !student.last_login)
          const active = item.students.filter((student) => student.last_login)
          return (
            <details key={item.class_id} className="group">
              <summary className="grid cursor-pointer list-none grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                <span className="text-lg font-semibold">{item.class_name}</span>
                <span className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <span className="block h-full bg-green-600" style={{ width: `${share(item.logged_in, item.total)}%` }} />
                </span>
                <span className="flex items-center gap-2 text-sm tabular-nums">
                  {item.logged_in} / {item.total}
                  <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                </span>
              </summary>
              <div className="grid gap-6 pb-5 text-sm sm:grid-cols-2">
                <div>
                  <h3 className="font-sans font-medium">Még nem lépett be ({missing.length})</h3>
                  <ul className="mt-1.5 space-y-1 text-muted-foreground">
                    {missing.map((student) => <li key={student.id}>{student.name}</li>)}
                  </ul>
                </div>
                <div>
                  <h3 className="font-sans font-medium">Utolsó belépés ({active.length})</h3>
                  <ul className="mt-1.5 space-y-1 text-muted-foreground">
                    {active.map((student) => (
                      <li key={student.id} className="flex justify-between gap-3">
                        <span className="min-w-0 truncate">{student.name}</span>
                        <span className="shrink-0 tabular-nums">{format(new Date(student.last_login as string), "MMM d., H:mm", { locale: hu })}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </details>
          )
        })}
      </AdminList>
    </AdminSection>
  )
}
