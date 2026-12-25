"use client"

import { useState, useEffect } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Spinner } from "@/components/ui/spinner"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { AdminEmpty, AdminList, AdminSection } from "./admin-ui"
import { apiClient } from "@/lib/api"
import { format, subDays } from "date-fns"

interface HeatmapData {
  dates: string[]
  classes: Array<{
    id: number
    name: string
    data: Array<{
      date: string
      value: number
      intensity: number
    }>
  }>
}

const INTENSITY_COLORS = [
  'bg-muted',
  'bg-green-200 dark:bg-green-950',
  'bg-green-300 dark:bg-green-900',
  'bg-green-500 dark:bg-green-700',
  'bg-green-600 dark:bg-green-600',
  'bg-green-800 dark:bg-green-400',
]

export function ClassActivityHeatmap() {
  const [data, setData] = useState<HeatmapData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [metricType, setMetricType] = useState<'submissions' | 'approvals' | 'logins'>('submissions')
  const [dateRange, setDateRange] = useState<number>(30) // days

  const loadHeatmap = async () => {
    try {
      setLoading(true)
      setError(null)

      const toDate = format(new Date(), 'yyyy-MM-dd')
      const fromDate = format(subDays(new Date(), dateRange), 'yyyy-MM-dd')

      const response = await apiClient.getClassActivityHeatmap(fromDate, toDate, metricType)
      setData(response)
    } catch (err: unknown) {
      const error = err as { detail?: string; message?: string }
      setError(error.detail || error.message || "Hiba az aktivitás betöltése közben")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadHeatmap()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metricType, dateRange])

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

  const metricLabels = {
    submissions: 'Beadások',
    approvals: 'Jóváhagyások',
    logins: 'Bejelentkezések',
  }

  return (
    <AdminSection
      title="Aktivitás naponta"
      description="Egy négyzet egy nap. Minél erősebb a zöld, annál több történt aznap az osztályban."
      actions={
        <>
          <Select value={metricType} onValueChange={(value) => setMetricType(value as typeof metricType)}>
            <SelectTrigger className="w-44" aria-label="Mit mutasson"><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(metricLabels).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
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
        {data.classes.length === 0 && <AdminEmpty title="Nincs adat ebben az időszakban" />}
        {data.classes.map((item) => (
          <div key={item.id} className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-4 py-3">
            <p className="text-lg font-semibold">{item.name}</p>
            <div className="flex flex-wrap gap-0.5" role="img" aria-label={`${item.name}: ${metricLabels[metricType].toLowerCase()} naponta`}>
              {item.data.map((point) => (
                <span
                  key={point.date}
                  title={`${format(new Date(point.date), 'yyyy. MM. dd.')}: ${point.value}`}
                  className={cn('size-3.5 rounded-sm', INTENSITY_COLORS[point.intensity])}
                />
              ))}
            </div>
            <p className="text-sm tabular-nums text-muted-foreground">{item.data.reduce((sum, point) => sum + point.value, 0)}</p>
          </div>
        ))}
      </AdminList>
    </AdminSection>
  )
}
