"use client"

import { useState, useEffect } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Spinner } from "@/components/ui/spinner"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertCircle } from "lucide-react"
import { AdminEmpty, AdminList, AdminSection } from "./admin-ui"
import { apiClient } from "@/lib/api"
import { format, subDays } from "date-fns"

interface ApprovalRatesData {
  overall_rate: number
  by_teacher: Array<{
    teacher_id: number
    teacher_name: string
    total: number
    approved: number
    rejected: number
    approval_rate: number
  }>
  by_type: Array<{
    type_id: number
    type_name: string
    total: number
    approved: number
    rejected: number
    approval_rate: number
  }>
  by_class: Array<{
    class_id: number
    class_name: string
    total: number
    approved: number
    rejected: number
    approval_rate: number
  }>
  trend: Array<{
    date: string
    approval_rate: number
    total: number
  }>
}

export function ApprovalRatesAnalytics() {
  const [data, setData] = useState<ApprovalRatesData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [group, setGroup] = useState<'class' | 'teacher' | 'type'>('class')
  const [dateRange, setDateRange] = useState<number>(30)

  const loadApprovalRates = async () => {
    try {
      setLoading(true)
      setError(null)

      const toDate = format(new Date(), 'yyyy-MM-dd')
      const fromDate = format(subDays(new Date(), dateRange), 'yyyy-MM-dd')

      const response = await apiClient.getApprovalRates(fromDate, toDate, 'all')
      setData(response)
    } catch (err: unknown) {
      const error = err as { detail?: string; message?: string }
      setError(error.detail || error.message || "Hiba az elemzés betöltése közben")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadApprovalRates()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange])

  if (loading && !data) {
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

  if (!data) {
    return null
  }

  const groups = {
    teacher: data.by_teacher.map((item) => ({ ...item, id: item.teacher_id, name: item.teacher_name })),
    type: data.by_type.map((item) => ({ ...item, id: item.type_id, name: item.type_name })),
    class: data.by_class.map((item) => ({ ...item, id: item.class_id, name: item.class_name })),
  }
  const rows = [...groups[group]].sort((a, b) => b.total - a.total)

  return (
    <AdminSection
      title="Jóváhagyási arány"
      description={`Az elmúlt ${dateRange} napban az igazolások ${Math.round(data.overall_rate)}%-át hagyták jóvá.`}
      actions={
        <>
          <Select value={group} onValueChange={(value) => setGroup(value as typeof group)}>
            <SelectTrigger className="w-40" aria-label="Bontás"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="class">Osztályonként</SelectItem>
              <SelectItem value="teacher">Tanáronként</SelectItem>
              <SelectItem value="type">Típusonként</SelectItem>
            </SelectContent>
          </Select>
          <Select value={dateRange.toString()} onValueChange={(value) => setDateRange(Number(value))}>
            <SelectTrigger className="w-28" aria-label="Időszak"><SelectValue /></SelectTrigger>
            <SelectContent>
              {[7, 14, 30, 60, 90].map((days) => <SelectItem key={days} value={String(days)}>{days} nap</SelectItem>)}
            </SelectContent>
          </Select>
        </>
      }
    >
      <AdminList>
        {rows.length === 0 && <AdminEmpty title="Nincs adat ebben az időszakban" />}
        {rows.map((row) => {
          const open = Math.max(0, row.total - row.approved - row.rejected)
          return (
            <div key={row.id} className="grid items-center gap-x-6 gap-y-2 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
              <p className="truncate font-medium">{row.name}</p>
              <div>
                <div className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <span className="bg-green-600" style={{ flexGrow: row.approved }} />
                  <span className="bg-red-600" style={{ flexGrow: row.rejected }} />
                  <span style={{ flexGrow: open }} />
                </div>
                <p className="mt-1.5 text-sm tabular-nums text-muted-foreground">
                  {row.approved} jóváhagyva · {row.rejected} elutasítva · {open} nyitott
                </p>
              </div>
            </div>
          )
        })}
      </AdminList>
    </AdminSection>
  )
}
