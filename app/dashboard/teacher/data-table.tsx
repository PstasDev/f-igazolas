"use client"

import * as React from "react"
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  PaginationState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { BKKAlertVerificationCard } from "@/components/ui/BKKAlertVerificationCard"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { 
  Check, 
  X, 
  Calendar, 
  Clock, 
  FileText, 
  User, 
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  AlertCircle,
  Info,
  RotateCcw,
  CheckCheck,
  XCircle,
  Clapperboard,
  Download,
  ChevronDown,
  Filter,
  Search,
  Sparkles,
  Loader2,
  AlertTriangle
} from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { getIgazolasType, isMultiDayAbsence, buildCalendarGrid, getDayOfWeekShort } from "../types"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { IgazolasTableRow } from "@/app/dashboard/types"
import { ScrollArea } from "@/components/ui/scroll-area"
import { GoogleDriveIcon } from "./columns"
import { apiClient } from "@/lib/api"
import { PeriodSquaresMini } from "@/components/PeriodSquaresMini"
import { toast } from "sonner"
import { getPeriodSchedule } from "@/lib/periods"
import * as XLSX from 'xlsx'
import { useFrontendConfig } from "@/app/context/FrontendConfigContext"
import { HianyPotlasDialog } from "./components/HianyPotlasDialog"
import SwipeRow, { type SwipeAction } from '@/components/SwipeRow'
import RubberSegment from '@/components/RubberSegment'

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  onDataChange?: () => void
  onOptimisticUpdate?: (id: string, newAllapot: string) => void
  onApprove?: (id: string) => Promise<boolean>
  onReject?: (id: string) => Promise<boolean>
  undoAction?: { id: string; busy?: boolean } | null
  onUndoAction?: (id: string) => Promise<boolean>
  ftvSyncStatus?: React.ReactNode
  showFtvFeatures?: boolean
}

// Utility function to get row highlight class based on submission delay
function getSubmissionDelayClass(startDate: string, submittedAt: string): string {
  const absenceDate = new Date(startDate)
  const submitDate = new Date(submittedAt)
  
  // Calculate the difference in days
  const diffTime = submitDate.getTime() - absenceDate.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  // Under 2 weeks (14 days): normal
  if (diffDays < 14) {
    return ""
  }
  // 2 weeks to 1 month (14-30 days): yellow
  else if (diffDays < 30) {
    return "bg-yellow-100 dark:bg-yellow-900/30 hover:bg-yellow-200 dark:hover:bg-yellow-900/40"
  }
  // Over 1 month (30+ days): red
  else {
    return "bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/40"
  }
}

export function getSubmissionDelayForegroundClass(startDate: string, submittedAt: string): string {
  const absenceDate = new Date(startDate)
  const submitDate = new Date(submittedAt)

  const diffTime = submitDate.getTime() - absenceDate.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 14) {
    return ""
  } else if (diffDays < 30) {
    return "text-yellow-700 dark:text-yellow-300"
  } else {
    return "text-red-700 dark:text-red-300"
  }
}

// Compact, flat status icon for the mobile card list (no badge chrome/shadows)
function MobileStatusIcon({ allapot }: { allapot: string }) {
  if (allapot === 'Elfogadva')
    return (
      <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 bg-green-500/15 text-green-700 dark:text-green-400" title="Elfogadva">
        <Check className="h-3.5 w-3.5" />
      </div>
    )
  if (allapot === 'Elutasítva')
    return (
      <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 bg-red-500/15 text-red-700 dark:text-red-400" title="Elutasítva">
        <X className="h-3.5 w-3.5" />
      </div>
    )
  if (allapot === 'Hiánypótlásra visszaküldve')
    return (
      <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 bg-orange-500/15 text-orange-700 dark:text-orange-400" title="Hiánypótlás">
        <AlertTriangle className="h-3.5 w-3.5" />
      </div>
    )
  return (
    <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 bg-blue-500/15 text-blue-700 dark:text-blue-400" title="Függőben">
      <Clock className="h-3.5 w-3.5" />
    </div>
  )
}

export function DataTable<TData, TValue>({
  columns,
  data,
  onDataChange,
  onOptimisticUpdate,
  onApprove,
  onReject,
  undoAction,
  onUndoAction,
  ftvSyncStatus,
  showFtvFeatures = false,
}: DataTableProps<TData, TValue>) {
  const { config, updateConfig, loading: configLoading } = useFrontendConfig()
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState({})
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })
  const [selectedRow, setSelectedRow] = React.useState<IgazolasTableRow | null>(null)
  const [isSheetOpen, setIsSheetOpen] = React.useState(false)
  const [filterStatus, setFilterStatus] = React.useState<string>("all")
  const [filterType, setFilterType] = React.useState<string>("all")
  const [filterFTV, setFilterFTV] = React.useState<string>("all")
  const [dateFrom, setDateFrom] = React.useState<string>("")
  const [dateTo, setDateTo] = React.useState<string>("")
  const [isSearchCollapsed, setIsSearchCollapsed] = React.useState(true)
  const [igazolasTipusok, setIgazolasTipusok] = React.useState<string[]>([])
  const [isEasyProcessingActive, setIsEasyProcessingActive] = React.useState(false)
  const isActivatingEasyProcessing = React.useRef(false)
  const hasInitializedSmartFilter = React.useRef(false)
  const [isDataReady, setIsDataReady] = React.useState(false)
  const [searchValue, setSearchValue] = React.useState<string>("")

  // Hiánypótlás request dialog (orange button) state
  const [hianyPotlasOpen, setHianyPotlasOpen] = React.useState(false)
  const [hianyPotlasSubmitting, setHianyPotlasSubmitting] = React.useState(false)

  // Confirm dialog shown when approving/rejecting an igazolás that's currently
  // awaiting the student's hiánypótlás response
  const [confirmActionOpen, setConfirmActionOpen] = React.useState(false)
  const [pendingConfirmAction, setPendingConfirmAction] = React.useState<'Elfogadva' | 'Elutasítva' | null>(null)

  // Attachment image state for server-stored images
  const [attachmentBlobUrl, setAttachmentBlobUrl] = React.useState<string | null>(null)
  const [isImageFullscreen, setIsImageFullscreen] = React.useState(false)

  // Keep the open details sheet in sync when a parent quick action updates the
  // selected record (for example after confirming an iskolaérdekű rejection).
  React.useEffect(() => {
    if (!selectedRow) return
    const updated = (data as unknown as IgazolasTableRow[]).find((row) => row.id === selectedRow.id)
    if (!updated || updated.allapot === selectedRow.allapot) return
    setSelectedRow((current) => current && current.id === updated.id
      ? { ...current, ...updated }
      : current
    )
  }, [data, selectedRow?.id])

  // Track when data is ready (has loaded at least once)
  React.useEffect(() => {
    if (data && data.length >= 0 && !isDataReady) {
      console.log('Data is ready, length:', data.length)
      setIsDataReady(true)
    }
  }, [data, isDataReady])

  // Check for calendar date filters on mount
  React.useEffect(() => {
    const storedDateFrom = sessionStorage.getItem('datatable_date_from')
    const storedDateTo = sessionStorage.getItem('datatable_date_to')
    const expandSearch = sessionStorage.getItem('datatable_expand_search')
    
    if (storedDateFrom && storedDateTo) {
      setDateFrom(storedDateFrom)
      setDateTo(storedDateTo)
      // Clear after reading
      sessionStorage.removeItem('datatable_date_from')
      sessionStorage.removeItem('datatable_date_to')
    }
    
    if (expandSearch === 'true') {
      setIsSearchCollapsed(false)
      sessionStorage.removeItem('datatable_expand_search')
    }
  }, [])

  // Fetch igazolas types on mount
  React.useEffect(() => {
    const fetchTypes = async () => {
      try {
        const types = await apiClient.listIgazolasTipus()
        setIgazolasTipusok(types.map(t => t.nev))
      } catch (error) {
        console.error('Failed to fetch igazolas types:', error)
      }
    }
    fetchTypes()
  }, [])

  // Fetch attachment blob for server-stored images when selected row changes
  React.useEffect(() => {
    setIsImageFullscreen(false)
    setAttachmentBlobUrl(prev => { if (prev) URL.revokeObjectURL(prev); return null })
    if (!selectedRow?.image_url) return
    let cancelled = false
    apiClient.getIgazolasImageBlob(parseInt(selectedRow.id, 10))
      .then(blob => {
        if (cancelled) return
        setAttachmentBlobUrl(URL.createObjectURL(blob))
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [selectedRow?.id, selectedRow?.image_url])

  React.useEffect(() => {
    if (!selectedRow) return
    const updated = (data as unknown as IgazolasTableRow[]).find((row) => row.id === selectedRow.id)
    if (!updated || updated.allapot === selectedRow.allapot) return
    setSelectedRow((current) => current && current.id === updated.id
      ? { ...current, ...updated }
      : current
    )
  }, [data, selectedRow?.id])

  // Debug: Log config changes
  React.useEffect(() => {
    console.log('Config changed:', {
      loading: configLoading,
      smartFilter: config.dashboard?.smartFilter,
      fullConfig: config,
    })
  }, [config, configLoading])

  // Initialize smart filter from FrontendConfig on mount
  React.useEffect(() => {
    console.log('[Smart Filter Init] Effect triggered', {
      configLoading,
      isDataReady,
      hasInitialized: hasInitializedSmartFilter.current,
      smartFilterValue: config.dashboard?.smartFilter,
    })

    // Wait for BOTH config to finish loading AND data to be ready
    if (configLoading || !isDataReady) {
      console.log('[Smart Filter Init] Waiting...', { configLoading, isDataReady })
      return
    }
    
    // Only initialize once
    if (hasInitializedSmartFilter.current) {
      console.log('[Smart Filter Init] Already initialized, skipping')
      return
    }
    
    const smartFilterEnabled = config.dashboard?.smartFilter ?? false
    console.log('[Smart Filter Init] Ready to initialize:', {
      smartFilterEnabled,
      configLoading,
      isDataReady,
      dataLength: data.length,
      fullDashboardConfig: config.dashboard,
    })
    
    if (smartFilterEnabled) {
      // Activate smart filter with CURRENT date
      console.log('[Smart Filter Init] ✅ ACTIVATING smart filter on load')
      isActivatingEasyProcessing.current = true
      setFilterStatus("pending")
      const today = new Date()
      const todayStr = today.toISOString().split('T')[0]
      setDateFrom("") // No start date - show all past
      setDateTo(todayStr) // Up to today (CURRENT date)
      setSorting([{ id: "date", desc: false }])
      setIsEasyProcessingActive(true)
      console.log('[Smart Filter Init] ✅ Filter settings applied:', {
        filterStatus: 'pending',
        dateFrom: '',
        dateTo: todayStr,
        sorting: 'date asc',
      })
    } else {
      console.log('[Smart Filter Init] Smart filter is disabled in config')
    }
    
    hasInitializedSmartFilter.current = true
    console.log('[Smart Filter Init] Initialization complete')
  }, [config, configLoading, isDataReady, data.length])

  // Watch for manual filter changes and deactivate easy processing mode
  React.useEffect(() => {
    // Don't deactivate if we're in the middle of activating easy processing
    if (isActivatingEasyProcessing.current) {
      isActivatingEasyProcessing.current = false
      return
    }
    
    if (isEasyProcessingActive) {
      // If easy processing is active and filters changed manually, deactivate
      setIsEasyProcessingActive(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus, filterType, filterFTV, dateFrom, dateTo])

  // Get filtered data based on all filters
  const getFilteredData = React.useMemo(() => {
    const igazolasokData = data as unknown as IgazolasTableRow[]
    let filtered = [...igazolasokData]

    // Apply search filter
    if (searchValue && searchValue.trim()) {
      const searchLower = searchValue.toLowerCase().trim()
      filtered = filtered.filter((item) =>
        item.studentName.toLowerCase().includes(searchLower) ||
        item.studentClass?.toLowerCase().includes(searchLower) ||
        item.type.toLowerCase().includes(searchLower) ||
        item.status?.toLowerCase().includes(searchLower) ||
        item.reason?.toLowerCase().includes(searchLower) ||
        item.allapot.toLowerCase().includes(searchLower) ||
        item.teacherNote?.toLowerCase().includes(searchLower)
      )
    }

    // Status filter
    if (filterStatus !== "all") {
      filtered = filtered.filter((item) => {
        if (filterStatus === "pending") return item.allapot === 'Függőben'
        if (filterStatus === "approved") return item.allapot === 'Elfogadva'
        if (filterStatus === "rejected") return item.allapot === 'Elutasítva'
        if (filterStatus === "revision") return item.allapot === 'Hiánypótlásra visszaküldve'
        return true
      })
    }

    // Type filter
    if (filterType !== "all") {
      filtered = filtered.filter((item) => item.type === filterType)
    }

    // FTV filter
    if (filterFTV !== "all") {
      filtered = filtered.filter((item) => {
        if (filterFTV === "ftv") return item.fromFTV === true
        if (filterFTV === "non-ftv") return !item.fromFTV
        return true
      })
    }

    // Date range filter
    if (dateFrom || dateTo) {
      filtered = filtered.filter((item) => {
        // Use the absence start date (startDate) instead of submission date
        const itemDate = new Date(item.startDate);
        // Normalize to midnight for date-only comparison
        itemDate.setHours(0, 0, 0, 0);
        let isValid = true;
        
        if (dateFrom) {
          const fromDate = new Date(dateFrom);
          fromDate.setHours(0, 0, 0, 0);
          isValid = isValid && itemDate >= fromDate;
        }
        
        if (dateTo) {
          const toDate = new Date(dateTo);
          toDate.setHours(0, 0, 0, 0);
          isValid = isValid && itemDate <= toDate;
        }
        
        return isValid;
      })
    }

    return filtered
  }, [data, filterStatus, filterType, filterFTV, searchValue, dateFrom, dateTo])

  // Reset to the first page whenever the active search/filters change, so the
  // table can't get stuck on a page number that no longer exists once the
  // filtered result set shrinks (e.g. searching a student with fewer pages).
  React.useEffect(() => {
    setPagination((prev) => (prev.pageIndex === 0 ? prev : { ...prev, pageIndex: 0 }))
  }, [searchValue, filterStatus, filterType, filterFTV, dateFrom, dateTo])

  const table = useReactTable({
    data: getFilteredData as TData[],
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    autoResetPageIndex: false, // Prevent automatic page reset
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      pagination,
    },
  })

  // Safety net: clamp the page index if the data itself shrinks (e.g. after a
  // refetch) and leaves the table pointing at a page that no longer exists.
  React.useEffect(() => {
    const pageCount = table.getPageCount()
    if (pageCount > 0 && pagination.pageIndex > pageCount - 1) {
      setPagination((prev) => ({ ...prev, pageIndex: pageCount - 1 }))
    }
  }, [table, pagination.pageIndex])

  const handleRowClick = (row: TData) => {
    const igazolas = row as unknown as IgazolasTableRow
    setSelectedRow(igazolas)
    setIsSheetOpen(true)
  }

  const handleApprove = () => {
    if (!selectedRow) return
    if (onApprove) {
      void onApprove(selectedRow.id).then((succeeded) => {
        if (!succeeded) return
        setSelectedRow((current) => current ? { ...current, allapot: 'Elfogadva' } : null)
        setIsSheetOpen(false)
      })
      return
    }
    if (selectedRow.allapot === 'Hiánypótlásra visszaküldve') {
      setPendingConfirmAction('Elfogadva')
      setConfirmActionOpen(true)
      return
    }
    performApprove()
  }

  const performApprove = async () => {
    if (!selectedRow) return
    
    try {
      // Optimistic update for the sheet display
      setSelectedRow(prev => prev ? { ...prev, allapot: 'Elfogadva' } : null);
      
      // Apply optimistic update to parent data
      onOptimisticUpdate?.(selectedRow.id, 'Elfogadva');
      
      await apiClient.quickActionIgazolas(parseInt(selectedRow.id), { action: 'Elfogadva' })
      
      toast.success('Igazolás jóváhagyva')
      setIsSheetOpen(false)
      
      // No need to refetch - optimistic update already applied
    } catch (error) {
      console.error('Failed to approve igazolás:', error)
      toast.error('Hiba történt az igazolás jóváhagyásakor')
      
      // Revert optimistic update on error
      setIsSheetOpen(false)
      onDataChange?.()
    }
  }

  const handleReject = () => {
    if (!selectedRow) return
    if (onReject) {
      void onReject(selectedRow.id).then((succeeded) => {
        if (!succeeded) return
        setSelectedRow((current) => current ? { ...current, allapot: 'Elutasítva' } : null)
        setIsSheetOpen(false)
      })
      return
    }
    if (selectedRow.allapot === 'Hiánypótlásra visszaküldve') {
      setPendingConfirmAction('Elutasítva')
      setConfirmActionOpen(true)
      return
    }
    performReject()
  }

  const performReject = async () => {
    if (!selectedRow) return
    
    try {
      // Optimistic update for the sheet display
      setSelectedRow(prev => prev ? { ...prev, allapot: 'Elutasítva' } : null);
      
      // Apply optimistic update to parent data
      onOptimisticUpdate?.(selectedRow.id, 'Elutasítva');
      
      await apiClient.quickActionIgazolas(parseInt(selectedRow.id), { action: 'Elutasítva' })
      
      toast.success('Igazolás elutasítva')
      setIsSheetOpen(false)
      
      // No need to refetch - optimistic update already applied
    } catch (error) {
      console.error('Failed to reject igazolás:', error)
      toast.error('Hiba történt az igazolás elutasításakor')
      
      // Revert optimistic update on error
      setIsSheetOpen(false)
      onDataChange?.()
    }
  }

  const handleConfirmAction = async () => {
    setConfirmActionOpen(false)
    if (pendingConfirmAction === 'Elfogadva') {
      await performApprove()
    } else if (pendingConfirmAction === 'Elutasítva') {
      await performReject()
    }
    setPendingConfirmAction(null)
  }

  const handleSendHianyPotlas = async (comment: string) => {
    if (!selectedRow) return
    try {
      setHianyPotlasSubmitting(true)
      setSelectedRow(prev => prev ? { ...prev, allapot: 'Hiánypótlásra visszaküldve', teacherNote: comment } : null)
      onOptimisticUpdate?.(selectedRow.id, 'Hiánypótlásra visszaküldve')

      await apiClient.quickActionIgazolas(parseInt(selectedRow.id), {
        action: 'Hiánypótlásra visszaküldve',
        megjegyzes_tanar: comment || undefined,
      })

      toast.success('Igazolás hiánypótlásra visszaküldve, a diák email értesítést kapott')
      setHianyPotlasOpen(false)
      setIsSheetOpen(false)
    } catch (error) {
      console.error('Failed to request hiánypótlás:', error)
      toast.error('Hiba történt a hiánypótlás küldésekor')
      setIsSheetOpen(false)
      onDataChange?.()
    } finally {
      setHianyPotlasSubmitting(false)
    }
  }

  const handleResetToPending = async () => {
    if (!selectedRow) return
    
    try {
      // Optimistic update for the sheet display
      setSelectedRow(prev => prev ? { ...prev, allapot: 'Függőben' } : null);
      
      // Apply optimistic update to parent data
      onOptimisticUpdate?.(selectedRow.id, 'Függőben');
      
      await apiClient.quickActionIgazolas(parseInt(selectedRow.id), { action: 'Függőben' })
      toast.success('Igazolás státusza visszaállítva függőben állapotra')
      setIsSheetOpen(false)
      
      // No need to refetch - optimistic update already applied
    } catch (error) {
      console.error('Failed to reset to pending:', error)
      toast.error('Hiba történt a státusz módosításakor')
      
      // Revert optimistic update on error
      setIsSheetOpen(false)
      onDataChange?.()
    }
  }

  const handleBulkApprove = async () => {
    try {
      const selectedRows = table.getFilteredSelectedRowModel().rows
      const ids = selectedRows.map(row => parseInt((row.original as unknown as IgazolasTableRow).id))
      
      if (ids.length === 0) {
        toast.error('Nincs kiválasztott igazolás')
        return
      }

      // Apply optimistic updates
      ids.forEach(id => {
        onOptimisticUpdate?.(id.toString(), 'Elfogadva');
      });

      await apiClient.bulkQuickActionIgazolas({ action: 'Elfogadva', ids })
      toast.success(`${ids.length} igazolás jóváhagyva`)
      setRowSelection({})
      
      // No need to refetch - optimistic updates already applied
    } catch (error) {
      console.error('Failed to bulk approve:', error)
      toast.error('Hiba történt a tömeges jóváhagyás során')
      
      // Revert on error by refetching
      setRowSelection({})
      onDataChange?.()
    }
  }

  const handleBulkReject = async () => {
    try {
      const selectedRows = table.getFilteredSelectedRowModel().rows
      const ids = selectedRows.map(row => parseInt((row.original as unknown as IgazolasTableRow).id))
      
      if (ids.length === 0) {
        toast.error('Nincs kiválasztott igazolás')
        return
      }

      // Apply optimistic updates
      ids.forEach(id => {
        onOptimisticUpdate?.(id.toString(), 'Elutasítva');
      });

      await apiClient.bulkQuickActionIgazolas({ action: 'Elutasítva', ids })
      toast.success(`${ids.length} igazolás elutasítva`)
      setRowSelection({})
      
      // No need to refetch - optimistic updates already applied
    } catch (error) {
      console.error('Failed to bulk reject:', error)
      toast.error('Hiba történt a tömeges elutasítás során')
      
      // Revert on error by refetching
      setRowSelection({})
      onDataChange?.()
    }
  }

  const handleBulkSetPending = async () => {
    try {
      const selectedRows = table.getFilteredSelectedRowModel().rows
      const ids = selectedRows.map(row => parseInt((row.original as unknown as IgazolasTableRow).id))
      
      if (ids.length === 0) {
        toast.error('Nincs kiválasztott igazolás')
        return
      }

      // Apply optimistic updates
      ids.forEach(id => {
        onOptimisticUpdate?.(id.toString(), 'Függőben');
      });

      await apiClient.bulkQuickActionIgazolas({ action: 'Függőben', ids })
      toast.success(`${ids.length} igazolás visszaállítva függőben állapotra`)
      setRowSelection({})
      
      // No need to refetch - optimistic updates already applied
    } catch (error) {
      console.error('Failed to bulk set pending:', error)
      toast.error('Hiba történt a tömeges státusz módosítás során')
      
      // Revert on error by refetching
      setRowSelection({})
      onDataChange?.()
    }
  }

  const handleExportData = (format: 'csv' | 'tsv' | 'xlsx') => {
    const exportData = getFilteredData.map(igazolas => ({
      'Diák neve': igazolas.studentName,
      'Osztály': igazolas.studentClass,
      'Dátum': igazolas.date,
      'Típus': igazolas.type,
      'Státusz': igazolas.allapot,
      'Órák': igazolas.hours.join(', '),
      'Korrigált órák': igazolas.correctedHours?.join(', ') || '',
      'Megjegyzés': igazolas.status || '',
      'Tanári megjegyzés': igazolas.teacherNote || '',
      'Beküldve': igazolas.submittedAt,
      'FTV importált': igazolas.fromFTV ? 'Igen' : 'Nem'
    }));

    const timestamp = new Date().toISOString().split('T')[0];

    if (format === 'xlsx') {
      // Export as XLSX
      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Igazolások');
      XLSX.writeFile(wb, `igazolasok_${timestamp}.xlsx`);
    } else {
      // Export as CSV or TSV
      const separator = format === 'csv' ? ',' : '\t';
      const headers = Object.keys(exportData[0] || {});
      const csvRows = [
        headers.join(separator),
        ...exportData.map(row => headers.map(header => {
          const value = row[header as keyof typeof row];
          // Escape values containing separator, quotes, or newlines
          const stringValue = String(value);
          if (stringValue.includes(separator) || stringValue.includes('"') || stringValue.includes('\n')) {
            return `"${stringValue.replace(/"/g, '""')}"`;
          }
          return stringValue;
        }).join(separator))
      ];

      const content = csvRows.join('\n');
      // Use UTF-8 BOM for proper encoding in Excel
      const bom = '\uFEFF';
      const blob = new Blob([bom + content], { 
        type: format === 'csv' ? 'text/csv;charset=utf-8;' : 'text/tab-separated-values;charset=utf-8;' 
      });
      
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `igazolasok_${timestamp}.${format}`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    
    toast.success(`Igazolások exportálva ${format.toUpperCase()} formátumban!`);
  };

  const selectedRowsCount = table.getFilteredSelectedRowModel().rows.length
  const activeFilterCount =
    (filterStatus !== "all" ? 1 : 0) +
    (filterType !== "all" ? 1 : 0) +
    (filterFTV !== "all" ? 1 : 0) +
    (dateFrom ? 1 : 0) +
    (dateTo ? 1 : 0)

  const getHoursDisplay = (igazolas: IgazolasTableRow) => {
    const hours = igazolas.hours
    const correctedHours = igazolas.correctedHours || []
    const allapot = igazolas.allapot
    const fromFTV = igazolas.fromFTV || false
    
    return (
      <TooltipProvider>
        <div className="flex gap-2 flex-wrap">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((h) => {
            const isFTVHour = fromFTV && hours.includes(h)
            const isCorrectionHour = correctedHours.includes(h)
            const isRegularHour = !fromFTV && hours.includes(h)
            
            let bgColor = "period-inactive"
            let glowColor = ""
            let tooltipText = "Nincs hiányzás"
            
            if (isCorrectionHour) {
              if (allapot === 'Elfogadva') {
                bgColor = "period-approved"
                glowColor = "period-glow-green"
                tooltipText = `Diák korrekció - Osztályfőnök jóváhagyta\n${getPeriodSchedule(h)}`
              } else if (allapot === 'Elutasítva') {
                bgColor = "period-rejected"
                glowColor = "period-glow-red"
                tooltipText = `Diák korrekció - Osztályfőnök elutasította\n${getPeriodSchedule(h)}`
              } else {
                bgColor = "period-correction"
                glowColor = "period-glow-purple"
                tooltipText = `Diák korrekció - Osztályfőnöki jóváhagyásra vár\n${getPeriodSchedule(h)}`
              }
            } else if (isFTVHour) {
              if (allapot === 'Elfogadva') {
                bgColor = "period-approved"
                glowColor = "period-glow-green"
                tooltipText = `FTV importált - Osztályfőnök jóváhagyta\n${getPeriodSchedule(h)}`
              } else if (allapot === 'Elutasítva') {
                bgColor = "period-rejected"
                glowColor = "period-glow-red"
                tooltipText = `FTV importált - Osztályfőnök elutasította\n${getPeriodSchedule(h)}`
              } else {
                bgColor = "period-pending"
                glowColor = "period-glow-blue"
                tooltipText = `FTV importált - Médiatanár igazolta\n${getPeriodSchedule(h)}`
              }
            } else if (isRegularHour) {
              if (allapot === 'Függőben') {
                bgColor = "period-pending"
                glowColor = "period-glow-blue"
                tooltipText = `Ellenőrzésre vár\n${getPeriodSchedule(h)}`
              } else if (allapot === 'Elfogadva') {
                bgColor = "period-approved"
                glowColor = "period-glow-green"
                tooltipText = `Jóváhagyva\n${getPeriodSchedule(h)}`
              } else if (allapot === 'Hiánypótlásra visszaküldve') {
                bgColor = "period-revision"
                glowColor = "period-glow-orange"
                tooltipText = `Hiánypótlásra vár\n${getPeriodSchedule(h)}`
              } else {
                bgColor = "period-rejected"
                glowColor = "period-glow-red"
                tooltipText = `Elutasítva\n${getPeriodSchedule(h)}`
              }
            } else {
              tooltipText = `Nincs hiányzás\n${getPeriodSchedule(h)}`
            }
            
            const isActive = isFTVHour || isCorrectionHour || isRegularHour
            
            return (
              <Tooltip key={h}>
                <TooltipTrigger asChild>
                  <span
                    className={`inline-flex items-center justify-center w-10 h-10 text-sm font-bold rounded-lg cursor-help transition-all duration-500 ease-in-out transform ${bgColor} ${isActive ? glowColor : ''} hover:scale-110`}
                  >
                    {h}
                  </span>
                </TooltipTrigger>
                <TooltipContent className="bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-800 border-slate-600 dark:border-slate-400 font-medium text-xs whitespace-pre-line max-w-xs shadow-lg">
                  {tooltipText}
                </TooltipContent>
              </Tooltip>
            )
          })}
        </div>
      </TooltipProvider>
    )
  }

  return (
    <>
      <div className="space-y-4">
        {/* Flat search, filters and legend toolbar */}
        <Collapsible open={!isSearchCollapsed} onOpenChange={(open) => setIsSearchCollapsed(!open)}>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label="Keresés az igazolások között"
                  placeholder="Diák neve, osztály, típus, státusz vagy megjegyzés alapján..."
                  value={searchValue}
                  onChange={(event) => setSearchValue(event.target.value)}
                  className="pl-10 pr-10"
                />
                {searchValue && (
                  <button
                    type="button"
                    onClick={() => setSearchValue("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 transition-colors hover:bg-muted"
                    aria-label="Keresés törlése"
                  >
                    <X className="h-4 w-4 text-muted-foreground" />
                  </button>
                )}
              </div>

              <CollapsibleTrigger asChild>
                <Button variant="outline" size="icon" className="relative shrink-0" aria-label="Szűrők">
                  <Filter className="h-4 w-4" />
                  {activeFilterCount > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
              </CollapsibleTrigger>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="icon" className="shrink-0" aria-label="Jelmagyarázat">
                    <Info className="h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="max-h-[70vh] w-80 overflow-y-auto">
                  <div className="space-y-6">
                    <div className="flex items-center gap-2">
                      <Info className="h-4 w-4" />
                      <span className="font-semibold">Jelmagyarázat</span>
                    </div>
                    <div>
                      <h4 className="mb-3 text-sm font-semibold text-muted-foreground">Órarend színkódok</h4>
                      <div className="grid grid-cols-1 gap-3">
                        <div className="flex items-center gap-2 rounded-lg bg-muted/30 p-2">
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-blue-500 text-xs font-bold text-white shadow-sm">0</span>
                          <span className="text-sm font-medium">Függőben / FTV importált</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-lg bg-muted/30 p-2">
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-purple-500 text-xs font-bold text-white shadow-sm">0</span>
                          <span className="text-sm font-medium">Diák korrekció</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-lg bg-muted/30 p-2">
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-green-500 text-xs font-bold text-white shadow-sm">0</span>
                          <span className="text-sm font-medium">Jóváhagyva</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-lg bg-muted/30 p-2">
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-red-500 text-xs font-bold text-white shadow-sm">0</span>
                          <span className="text-sm font-medium">Elutasítva</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-lg bg-muted/30 p-2">
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded border bg-muted text-xs font-bold text-muted-foreground">0</span>
                          <span className="text-sm font-medium">Nincs hiányzás</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="mb-3 text-sm font-semibold text-muted-foreground">Beadási késés</h4>
                      <div className="grid grid-cols-1 gap-3">
                        <div className="flex items-center gap-2 rounded-lg bg-muted/30 p-2">
                          <div className="h-5 w-5 shrink-0 rounded border bg-white dark:bg-slate-950" />
                          <span className="text-sm font-medium">Kevesebb mint 2 hét</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-lg bg-muted/30 p-2">
                          <div className="h-5 w-5 shrink-0 rounded border bg-yellow-200 dark:bg-yellow-800" />
                          <span className="text-sm font-medium">2 hét - 1 hónap</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-lg bg-muted/30 p-2">
                          <div className="h-5 w-5 shrink-0 rounded border bg-red-200 dark:bg-red-800" />
                          <span className="text-sm font-medium">Több mint 1 hónap</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            <CollapsibleContent>
              <Card className="border">
                <CardContent className="space-y-6 p-4">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold">Részletes szűrők</div>
                    <Badge variant="secondary" className="px-3 py-1">
                      {table.getFilteredRowModel().rows.length} találat
                    </Badge>
                  </div>
            {/* Quick Action - Könnyű feldolgozás */}
            <div className="p-4 rounded-lg border bg-muted/30">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
                <div className="flex-1">
                  <Label className="text-sm font-semibold">Könnyű feldolgozás</Label>
                  <p className="text-xs text-muted-foreground mt-1">
                    Rendezés dátum szerint, csak <span className="text-blue-500 dark:text-blue-400">függőben</span> lévő és múltbeli igazolások
                    <br />
                    <span className="text-cyan-500 dark:text-cyan-400 inline-flex items-center gap-1 mt-1">
                      {/* new icon */}
                      <Sparkles className="
                        size-4
                      " />
                      A rendszer megjegyzi a beállítást a következő látogatáskor
                    </span>
                  </p>
                </div>
                <Button
                  variant={isEasyProcessingActive ? "outline" : "default"}
                  size="sm"
                  onClick={async () => {
                    if (isEasyProcessingActive) {
                      // Deactivate - clear filters and persist to backend
                      setFilterStatus("all")
                      setDateFrom("")
                      setDateTo("")
                      setSorting([])
                      setIsEasyProcessingActive(false)
                      
                      // Persist deactivation to backend
                      try {
                        console.log('Deactivating smart filter, updating backend...')
                        await updateConfig({
                          dashboard: {
                            smartFilter: false,
                          },
                        })
                        console.log('Smart filter deactivated and saved')
                      } catch (error) {
                        console.error('Failed to update smartFilter config:', error)
                        toast.error('Nem sikerült menteni a beállítást')
                      }
                    } else {
                      // Activate - set filters for past (up to today) and persist to backend
                      isActivatingEasyProcessing.current = true
                      setFilterStatus("pending")
                      const today = new Date()
                      setDateFrom("") // No start date - show all past
                      setDateTo(today.toISOString().split('T')[0]) // Up to today
                      setSorting([{ id: "date", desc: false }])
                      setIsEasyProcessingActive(true)
                      
                      // Persist activation to backend
                      try {
                        console.log('Activating smart filter, updating backend...')
                        await updateConfig({
                          dashboard: {
                            smartFilter: true,
                          },
                        })
                        console.log('Smart filter activated and saved')
                      } catch (error) {
                        console.error('Failed to update smartFilter config:', error)
                        toast.error('Nem sikerült menteni a beállítást')
                      }
                    }
                  }}
                  className={`w-full sm:w-auto flex-shrink-0 gap-1 ${isEasyProcessingActive ? 'border-green-500 text-green-600 hover:bg-green-50 dark:border-green-600 dark:text-green-500 dark:hover:bg-green-950' : ''}`}
                >
                  {isEasyProcessingActive ? (
                    <>
                      <Check className="h-4 w-4" />
                      Aktív
                    </>
                  ) : (
                    'Aktiválás'
                  )}
                </Button>
              </div>
            </div>

            {/* Filter Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Státusz</Label>
                <RubberSegment
                  aria-label="Igazolások szűrése státusz alapján"
                  value={filterStatus}
                  onChange={setFilterStatus}
                  size="md"
                  inset={0}
                  trackColor="var(--muted)"
                  thumbColor="var(--background)"
                  textColor="var(--muted-foreground)"
                  activeTextColor="var(--foreground)"
                  className="w-full"
                  items={[
                    { value: 'all', label: <span aria-label="Minden státusz" title="Minden státusz">Mind</span> },
                    { value: 'pending', label: <span aria-label="Függőben" title="Függőben">Függő</span> },
                    { value: 'revision', label: <span aria-label="Hiánypótlásra visszaküldve" title="Hiánypótlásra visszaküldve">Pótlás</span> },
                    { value: 'approved', label: <span aria-label="Jóváhagyva" title="Jóváhagyva">Elfogad</span> },
                    { value: 'rejected', label: <span aria-label="Elutasítva" title="Elutasítva">Elutas.</span> },
                  ]}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Hiányzás típusa</Label>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Válassz típust" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Minden típus</SelectItem>
                    {igazolasTipusok.map((tipus) => (
                      <SelectItem key={tipus} value={tipus}>
                        {tipus}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {showFtvFeatures && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">FTV importált</Label>
                  <Select value={filterFTV} onValueChange={setFilterFTV}>
                    <SelectTrigger>
                      <SelectValue placeholder="FTV státusz" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Mind</SelectItem>
                      <SelectItem value="ftv">
                        <div className="flex items-center gap-2">
                          <Clapperboard className="h-3 w-3 text-blue-500 drop-shadow-md shadow-blue-500" />
                          Csak <span className="text-blue-500 drop-shadow-md shadow-blue-500 font-bold">FTV</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="non-ftv">Csak manuális</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* Date Range Filter */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Dátum tartomány</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Ettől</Label>
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Eddig</Label>
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Active Filters */}
            {(filterStatus !== "all" || filterType !== "all" || filterFTV !== "all" || dateFrom || dateTo || searchValue) && (
              <div className="flex flex-wrap gap-2 items-center pt-4 border-t">
                <span className="text-sm font-medium text-muted-foreground">Aktív szűrők:</span>
                {searchValue && (
                  <Badge variant="outline" className="gap-2">
                    Keresés: {searchValue}
                    <button 
                      onClick={() => setSearchValue("")} 
                      className="ml-1 hover:bg-muted rounded-full p-0.5 transition-colors"
                    >
                      <X className="h-3 w-3 cursor-pointer" />
                    </button>
                  </Badge>
                )}
                {filterStatus !== "all" && (
                  <Badge variant="outline" className="gap-2">
                    Státusz: {filterStatus === "pending" ? "Függőben" : filterStatus === "approved" ? "Jóváhagyva" : filterStatus === "revision" ? "Hiánypótlás" : "Elutasítva"}
                    <button 
                      onClick={() => setFilterStatus("all")} 
                      className="ml-1 hover:bg-muted rounded-full p-0.5 transition-colors"
                    >
                      <X className="h-3 w-3 cursor-pointer" />
                    </button>
                  </Badge>
                )}
                {filterType !== "all" && (
                  <Badge variant="outline" className="gap-2">
                    Típus: {filterType}
                    <button 
                      onClick={() => setFilterType("all")} 
                      className="ml-1 hover:bg-muted rounded-full p-0.5 transition-colors"
                    >
                      <X className="h-3 w-3 cursor-pointer" />
                    </button>
                  </Badge>
                )}
                {filterFTV !== "all" && (
                  <Badge variant="outline" className="gap-2">
                    FTV: {filterFTV === "ftv" ? "Igen" : "Nem"}
                    <button 
                      onClick={() => setFilterFTV("all")} 
                      className="ml-1 hover:bg-muted rounded-full p-0.5 transition-colors"
                    >
                      <X className="h-3 w-3 cursor-pointer" />
                    </button>
                  </Badge>
                )}
                {dateFrom && (
                  <Badge variant="outline" className="gap-2">
                    Ettől: {dateFrom}
                    <button 
                      onClick={() => setDateFrom("")} 
                      className="ml-1 hover:bg-muted rounded-full p-0.5 transition-colors"
                    >
                      <X className="h-3 w-3 cursor-pointer" />
                    </button>
                  </Badge>
                )}
                {dateTo && (
                  <Badge variant="outline" className="gap-2">
                    Eddig: {dateTo}
                    <button 
                      onClick={() => setDateTo("")} 
                      className="ml-1 hover:bg-muted rounded-full p-0.5 transition-colors"
                    >
                      <X className="h-3 w-3 cursor-pointer" />
                    </button>
                  </Badge>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setFilterStatus("all")
                    setFilterType("all")
                    setFilterFTV("all")
                    setDateFrom("")
                    setDateTo("")
                    setSearchValue("")
                  }}
                  className="h-7 px-2 text-xs text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-200 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3 mr-1 text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-200" />
                  Összes törlése
                </Button>
              </div>
            )}
                </CardContent>
              </Card>
            </CollapsibleContent>
          </div>
        </Collapsible>

        {/* Bulk Actions */}
        {selectedRowsCount > 0 && (
          <Card className="border-primary/50 bg-primary/5">
            <CardContent className="py-4">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-2">
                  <Info className="h-5 w-5 text-primary" />
                  <span className="font-semibold text-sm">
                    {selectedRowsCount} igazolás kiválasztva
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleBulkApprove}
                    size="sm"
                    className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200"
                  >
                    <CheckCheck className="h-4 w-4 mr-2" />
                    Mind jóváhagy
                  </Button>
                  <Button
                    onClick={handleBulkReject}
                    size="sm"
                    className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Mind elutasít
                  </Button>
                  <Button
                    onClick={handleBulkSetPending}
                    size="sm"
                    className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-300 text-blue-700 hover:from-blue-100 hover:to-blue-200 hover:border-blue-400 dark:from-blue-900/20 dark:to-blue-900/30 dark:text-blue-400 dark:hover:from-blue-900/30 dark:hover:to-blue-900/40 shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200"
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    Mind függőben
                  </Button>
                  <Button
                    onClick={() => setRowSelection({})}
                    size="sm"
                    variant="outline"
                    className="shadow-sm hover:shadow-md transform hover:scale-105 transition-all duration-200"
                  >
                    Kijelölés törlése
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className={ftvSyncStatus ? "md:overflow-hidden md:rounded-lg md:border md:bg-card" : "space-y-4"}>
          {ftvSyncStatus && (
            <div className="mb-3 flex min-h-9 items-center border-b bg-muted/30 px-3 py-1 md:mb-0">
              {ftvSyncStatus}
            </div>
          )}

        {/* Mobile card list with non-destructive swipe-to-reveal actions. */}
        <div className="md:hidden space-y-1.5">
          {getFilteredData.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-muted-foreground">
              <AlertCircle className="h-8 w-8" />
              <p className="font-medium">{data.length === 0 ? 'Még nem érkezett igazolás' : 'Nincs találat'}</p>
              <p className="text-sm">{data.length === 0 ? 'Itt jelennek meg az osztályod diákjai által beküldött igazolások.' : 'Próbálj más keresési feltételeket'}</p>
            </div>
          ) : (
            getFilteredData.map((item) => {
              const typeInfo = getIgazolasType(item.type)
              const allapot = item.allapot
              const canReview = allapot === 'Függőben' || allapot === 'Hiánypótlásra visszaküldve'
              const canUndoRecentAction = undoAction?.id === item.id && !!onUndoAction
              const openDetails = () => handleRowClick(item as TData)
              const swipeActions: SwipeAction[] = canUndoRecentAction
                ? [
                    {
                      id: 'undo',
                      label: 'Visszavonás',
                      icon: <RotateCcw className="h-4 w-4" aria-hidden="true" />,
                      color: '#d97706',
                      dismiss: false,
                      onSelect: () => { if (onUndoAction) void onUndoAction(item.id) },
                    },
                  ]
                : canReview
                ? [
                    {
                      id: 'approve',
                      label: 'Jóváhagy',
                      icon: <Check className="h-4 w-4" aria-hidden="true" />,
                      color: '#16a34a',
                      dismiss: false,
                      onSelect: () => onApprove ? void onApprove(item.id) : openDetails(),
                    },
                    {
                      id: 'reject',
                      label: 'Elutasít',
                      icon: <X className="h-4 w-4" aria-hidden="true" />,
                      color: '#dc2626',
                      dismiss: false,
                      onSelect: () => onReject ? void onReject(item.id) : openDetails(),
                    },
                  ]
                : [
                    {
                      id: 'details',
                      label: 'Részletek',
                      icon: <FileText className="h-4 w-4" aria-hidden="true" />,
                      color: '#475569',
                      dismiss: false,
                      onSelect: openDetails,
                    },
                  ]
              return (
                <SwipeRow
                  key={item.id}
                  label={`Igazolás ${item.studentName} részére`}
                  actions={swipeActions}
                  actionColor={canUndoRecentAction ? '#d97706' : canReview ? '#16a34a' : '#475569'}
                  drawerColor="var(--muted)"
                  rowColor="var(--card)"
                  textColor="var(--card-foreground)"
                  direction="left"
                  actionWidth={88}
                  height={104}
                  fullSwipe={canUndoRecentAction || canReview}
                  haptic={false}
                  onTap={openDetails}
                  disabled={canUndoRecentAction && !!undoAction?.busy}
                  className="rounded-lg border border-border"
                >
                  <div className="flex w-full min-w-0 items-center gap-2.5">
                    {/* Left: category icon */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0 ${typeInfo.bgClass}`}>
                      {typeInfo.emoji}
                    </div>

                    {/* Middle: type/date, student name & reason, period squares */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 text-[10px] uppercase tracking-wide font-semibold text-muted-foreground">
                        <span className="truncate">{typeInfo.name}</span>
                        <span className="shrink-0">·</span>
                        <span className="shrink-0">{item.date}</span>
                      </div>
                      <p className="text-foreground font-bold text-sm leading-tight truncate mt-0.5">
                        {item.studentName} <span className="text-muted-foreground font-normal">{item.studentClass}</span>
                      </p>
                      {/* item.status maps to megjegyzes_diak (student reason) in teacher view */}
                      <p className="text-muted-foreground text-xs font-medium leading-tight truncate mt-0.5">
                        {item.status && item.status !== 'Nincs megjegyzés' ? item.status : <span className="italic font-normal">Nincs megjegyzés</span>}
                      </p>
                      <PeriodSquaresMini
                        hours={item.hours}
                        correctedHours={item.correctedHours}
                        fromFTV={item.fromFTV}
                        allapot={item.allapot}
                        startDate={item.startDate}
                        endDate={item.endDate}
                        className="mt-1.5"
                      />
                    </div>

                    <MobileStatusIcon allapot={allapot} />
                  </div>
                </SwipeRow>
              )
            })
          )}
        </div>
        <p className="mt-2 flex items-center gap-1.5 px-1 text-xs text-muted-foreground md:hidden">
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Húzd balra a gyorsműveletekhez. Koppintással megnyílnak a részletek.
        </p>

        {/* Table (>= md) */}
        <div className="hidden md:block">
        {/* Table */}
        <Card className={ftvSyncStatus ? "rounded-none border-0 shadow-none" : undefined}>
          <CardContent className="p-0">
            <div className={ftvSyncStatus ? "overflow-hidden" : "rounded-lg overflow-hidden"}>
              <div className="overflow-x-auto">
                <Table className="min-w-full">
                  <TableHeader className="bg-muted/50">
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => {
                          return (
                            <TableHead key={header.id} className={`font-bold text-xs uppercase tracking-wide whitespace-nowrap align-middle ${header.column.id === 'actions' ? 'sticky right-0 z-10 border-l bg-muted' : ''}`}>
                              {header.isPlaceholder
                                ? null
                                : flexRender(
                                    header.column.columnDef.header,
                                    header.getContext()
                                  )}
                            </TableHead>
                          )
                        })}
                      </TableRow>
                    ))}
                  </TableHeader>
                  <TableBody>
                    {table.getRowModel().rows?.length ? (
                      table.getRowModel().rows.map((row) => {
                        const igazolas = row.original as unknown as IgazolasTableRow
                        const delayClass = getSubmissionDelayClass(igazolas.startDate, igazolas.submittedAt)
                        return (
                        <TableRow
                          key={row.id}
                          data-state={row.getIsSelected() && "selected"}
                          className={`transition-colors border-b ${delayClass || "hover:bg-muted/50"}`}
                        >
                          {row.getVisibleCells().map((cell) => (
                            <TableCell 
                              key={cell.id} 
                              className={`py-4 align-middle ${cell.column.id !== 'actions' ? 'cursor-pointer hover:bg-muted/30' : 'sticky right-0 z-10 border-l bg-card'}`}
                              onClick={cell.column.id !== 'actions' ? () => handleRowClick(row.original) : undefined}
                            >
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </TableCell>
                          ))}
                        </TableRow>
                        )
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={columns.length} className="h-32 text-center">
                          <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                            <AlertCircle className="h-8 w-8" />
                            <p className="font-medium">{data.length === 0 ? 'Még nem érkezett igazolás' : 'Nincs találat'}</p>
                            <p className="text-sm">{data.length === 0 ? 'Itt jelennek meg az osztályod diákjai által beküldött igazolások.' : 'Próbálj más keresési feltételeket'}</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pagination and Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="text-sm text-muted-foreground font-medium">
              Összesen {table.getFilteredRowModel().rows.length} igazolás
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export
                  <ChevronDown className="h-4 w-4 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => handleExportData('csv')}>
                  Export CSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExportData('tsv')}>
                  Export TSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExportData('xlsx')}>
                  Export XLSX
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="gap-1"
            >
              <ChevronLeft className="h-4 w-4" />
              Előző
            </Button>
            <div className="flex items-center gap-1">
              <div className="text-sm font-medium px-3 py-1.5 rounded-md bg-muted">
                {table.getState().pagination.pageIndex + 1} / {Math.max(1, table.getPageCount())}
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="gap-1"
            >
              Következő
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        </div>{/* end hidden md:block */}
        </div>
      </div>

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="w-full sm:max-w-3xl flex flex-col p-0 overflow-hidden">
          {selectedRow && (
            <>
              <SheetHeader className="p-6 pb-4 border-b shrink-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <SheetTitle className="text-2xl mb-1">Igazolás részletei</SheetTitle>
                    <SheetDescription className="text-base">
                      {selectedRow.studentName} • {selectedRow.studentClass}
                    </SheetDescription>
                  </div>
                  {selectedRow.allapot === 'Függőben' && (
                    <Badge variant="pending">
                      Függőben
                    </Badge>
                  )}
                  {selectedRow.allapot === 'Elfogadva' && (
                    <Badge variant="approved">
                      Elfogadva
                    </Badge>
                  )}
                  {selectedRow.allapot === 'Elutasítva' && (
                    <Badge variant="rejected">
                      Elutasítva
                    </Badge>
                  )}
                </div>
              </SheetHeader>

              <div className="flex-1 overflow-y-auto">
                <ScrollArea className="h-full">
                  <div className="p-6 space-y-6">
                    {/* Student Section */}
                    <Card className="border-2">
                      <CardHeader className="bg-muted/50 pb-4">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-lg bg-primary/10">
                            <User className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">Diák által beküldött adatok</CardTitle>
                            <CardDescription className="text-xs">Csak olvasható információk</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="pt-6 space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-2 p-3 rounded-lg bg-muted/30">
                            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Diák neve</Label>
                            <p className="font-semibold text-lg">{selectedRow.studentName}</p>
                          </div>
                          <div className="space-y-2 p-3 rounded-lg bg-muted/30">
                            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Osztály</Label>
                            <p className="font-semibold text-lg">{selectedRow.studentClass}</p>
                          </div>
                        </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2 p-3 rounded-lg bg-muted/30">
                          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Hiányzás típusa</Label>
                          {(() => {
                            const typeInfo = getIgazolasType(selectedRow.type)
                            return (
                              <Badge 
                                variant="outline" 
                                className={`${typeInfo.color} inline-flex items-center gap-1.5 font-medium`}
                              >
                                <span className="text-sm">{typeInfo.emoji}</span>
                                {typeInfo.name}
                              </Badge>
                            )
                          })()}
                        </div>
                        <div className="space-y-2 p-3 rounded-lg bg-muted/30">
                          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Dátum
                          </Label>
                          {isMultiDayAbsence(selectedRow.startDate, selectedRow.endDate) ? (
                            <div className="space-y-1">
                              <p className="text-sm font-semibold">{new Date(selectedRow.startDate).toLocaleDateString('hu-HU')}</p>
                              <p className="text-xs text-muted-foreground">→</p>
                              <p className="text-sm font-semibold">{new Date(selectedRow.endDate).toLocaleDateString('hu-HU')}</p>
                              <p className="text-xs text-muted-foreground mt-2">
                                {Math.ceil((new Date(selectedRow.endDate).getTime() - new Date(selectedRow.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1} nap
                              </p>
                            </div>
                          ) : (
                            <p className="font-semibold text-base">{selectedRow.date}</p>
                          )}
                        </div>
                      </div>

                        <div className="space-y-3 p-4 rounded-lg bg-muted/30">
                          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                            {isMultiDayAbsence(selectedRow.startDate, selectedRow.endDate) ? 'Érintett napok' : 'Érintett órák'}
                          </Label>
                          {isMultiDayAbsence(selectedRow.startDate, selectedRow.endDate) ? (
                            <div className="flex flex-col gap-1 w-fit">
                              {/* Day headers */}
                              <div className="grid grid-cols-7 gap-1">
                                {[1, 2, 3, 4, 5, 6, 0].map((dayIndex) => (
                                  <div
                                    key={dayIndex}
                                    className="flex items-center justify-center text-[10px] font-semibold text-muted-foreground uppercase h-5 w-9"
                                  >
                                    {getDayOfWeekShort(dayIndex)}
                                  </div>
                                ))}
                              </div>
                              
                              {/* Calendar weeks */}
                              {buildCalendarGrid(selectedRow.startDate, selectedRow.endDate).map((week, weekIndex) => (
                                <div key={weekIndex} className="grid grid-cols-7 gap-1">
                                  {week.map((day, dayIndex) => {
                                    let bgColor = "period-inactive";
                                    let glowColor = "";
                                    let tooltipText = `${day.date.toLocaleDateString('hu-HU', { weekday: 'long' })}\n${day.date.toLocaleDateString('hu-HU')}`;
                                    
                                    if (day.isInRange) {
                                      if (selectedRow.allapot === 'Függőben') {
                                        bgColor = "period-pending";
                                        glowColor = "period-glow-blue";
                                        tooltipText += "\nEllenőrzésre vár";
                                      } else if (selectedRow.allapot === 'Elfogadva') {
                                        bgColor = "period-approved";
                                        glowColor = "period-glow-green";
                                        tooltipText += "\nJóváhagyva";
                                      } else if (selectedRow.allapot === 'Hiánypótlásra visszaküldve') {
                                        bgColor = "period-revision";
                                        glowColor = "period-glow-orange";
                                        tooltipText += "\nHiánypótlásra vár";
                                      } else if (selectedRow.allapot === 'Elutasítva') {
                                        bgColor = "period-rejected";
                                        glowColor = "period-glow-red";
                                        tooltipText += "\nElutasítva";
                                      }
                                    } else {
                                      tooltipText = `${day.date.toLocaleDateString('hu-HU', { weekday: 'long' })}\n${day.date.toLocaleDateString('hu-HU')}\nNem érintett`;
                                    }
                                    
                                    return (
                                      <TooltipProvider key={dayIndex}>
                                        <Tooltip>
                                          <TooltipTrigger asChild>
                                            <span
                                              className={`inline-flex items-center justify-center w-9 h-9 text-xs font-bold rounded-full cursor-help transition-all duration-300 ease-in-out transform ${bgColor} ${day.isInRange ? glowColor : ''} hover:scale-110`}
                                            >
                                              {day.dayOfMonth}
                                            </span>
                                          </TooltipTrigger>
                                          <TooltipContent className="bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-800 border-slate-600 dark:border-slate-400 font-medium text-xs whitespace-pre-line max-w-xs shadow-lg">
                                            {tooltipText}
                                          </TooltipContent>
                                        </Tooltip>
                                      </TooltipProvider>
                                    );
                                  })}
                                </div>
                              ))}
                            </div>
                          ) : (
                            getHoursDisplay(selectedRow)
                          )}
                        </div>

                        {selectedRow.fromFTV && (
                          <Card className="border-2 border-blue-300 dark:border-blue-500 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/50 dark:to-cyan-950/50">
                            <CardHeader className="pb-4 bg-blue-100/50 dark:bg-blue-900/30">
                              <div className="flex items-start gap-3">
                                <div className="p-3 rounded-xl bg-blue-600 dark:bg-blue-500 shadow-lg">
                                  <Clapperboard className="h-6 w-6 text-white" />
                                </div>
                                <div className="flex-1">
                                  <CardTitle className="text-xl text-blue-900 dark:text-blue-200 flex items-center gap-2">
                                    FTV Sync
                                    <Badge variant="outline" className="bg-blue-200 text-blue-900 border-blue-400 dark:bg-blue-800 dark:text-blue-100 dark:border-blue-600 text-xs">
                                      Médiatanár által igazolva
                                    </Badge>
                                  </CardTitle>
                                  <CardDescription className="text-blue-700 dark:text-blue-400 mt-1">
                                    Forgatásszervezői Platform - Automatikus szinkronizálás
                                  </CardDescription>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent className="pt-4 space-y-4">
                              {/* Main FTV Info */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="p-3 rounded-lg bg-white/60 dark:bg-slate-800/60 border border-blue-200 dark:border-blue-700">
                                  <div className="flex items-center gap-2 mb-1">
                                    <div className="w-2 h-2 rounded-full bg-green-500 dark:bg-green-400 animate-pulse"></div>
                                    <Label className="text-xs font-bold text-blue-900 dark:text-blue-200 uppercase">Státusz</Label>
                                  </div>
                                  <p className="text-sm font-semibold text-blue-800 dark:text-blue-300">Médiatanár által visszaigazolva</p>
                                </div>
                                <div className="p-3 rounded-lg bg-white/60 dark:bg-slate-800/60 border border-blue-200 dark:border-blue-700">
                                  <div className="flex items-center gap-2 mb-1">
                                    <Clapperboard className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                                    <Label className="text-xs font-bold text-blue-900 dark:text-blue-200 uppercase">Forrás</Label>
                                  </div>
                                  <p className="text-sm font-semibold text-blue-800 dark:text-blue-300">FTV Forgatásszervező Platform</p>
                                </div>
                              </div>

                              {/* Important Note */}
                              <Alert className="border-cyan-300 dark:border-cyan-600 bg-cyan-50/50 dark:bg-cyan-900/20">
                                <Info className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                                <AlertTitle className="text-cyan-900 dark:text-cyan-300 font-semibold">Fontos információ</AlertTitle>
                                <AlertDescription className="text-cyan-800 dark:text-cyan-400 text-sm">
                                  Ez az igazolás közvetlenül a Forgatásszervezői Platformról került importálásra. 
                                  A médiatanár már visszaigazolta a diák jelenlétét a forgatáson.
                                </AlertDescription>
                              </Alert>

                              {/* Multi-day forgatás notice */}
                              {selectedRow.ftvTobbnapos && (
                                <Alert className="border-indigo-300 dark:border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/20">
                                  <Info className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                                  <AlertTitle className="text-indigo-900 dark:text-indigo-300 font-semibold">Többnapos forgatás</AlertTitle>
                                  <AlertDescription className="text-indigo-800 dark:text-indigo-400 text-sm">
                                    Ez a forgatás több napon átnyúló, ez a hiányzás csak az itt jelzett napra vonatkozik.
                                    {selectedRow.ftvForgatasVegDatum && (
                                      <> A teljes forgatás: {new Date(selectedRow.startDate).toLocaleDateString('hu-HU')} – {new Date(selectedRow.ftvForgatasVegDatum).toLocaleDateString('hu-HU')}.</>
                                    )}
                                  </AlertDescription>
                                </Alert>
                              )}

                              {/* Student Correction Section - Only show if there are extra minutes */}
                              {((selectedRow.minutesBefore ?? 0) > 0 || (selectedRow.minutesAfter ?? 0) > 0) && (
                                <div className="p-4 rounded-lg bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 border-2 border-purple-300 dark:border-purple-600">
                                  <div className="flex items-center gap-2 mb-3">
                                    <div className="p-2 rounded-lg bg-purple-600 dark:bg-purple-500">
                                      <User className="h-4 w-4 text-white" />
                                    </div>
                                    <div>
                                      <p className="font-bold text-purple-900 dark:text-purple-200">Diák által megadott extra időszak</p>
                                      <p className="text-xs text-purple-700 dark:text-purple-400">Osztályfőnöki jóváhagyásra vár</p>
                                    </div>
                                  </div>
                                  <div className="space-y-2">
                                    {(selectedRow.minutesBefore ?? 0) > 0 && (
                                      <div className="flex items-center gap-3 p-2 rounded-md bg-purple-100 dark:bg-purple-900/40 border border-purple-200 dark:border-purple-700">
                                        <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-purple-600 dark:bg-purple-500 text-white font-bold text-lg">
                                          {selectedRow.minutesBefore}
                                        </div>
                                        <div>
                                          <p className="text-sm font-semibold text-purple-900 dark:text-purple-200">Forgatás előtt</p>
                                          <p className="text-xs text-purple-700 dark:text-purple-400">Utazási idő, előkészület</p>
                                        </div>
                                      </div>
                                    )}
                                    {(selectedRow.minutesAfter ?? 0) > 0 && (
                                      <div className="flex items-center gap-3 p-2 rounded-md bg-purple-100 dark:bg-purple-900/40 border border-purple-200 dark:border-purple-700">
                                        <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-purple-600 dark:bg-purple-500 text-white font-bold text-lg">
                                          {selectedRow.minutesAfter}
                                        </div>
                                        <div>
                                          <p className="text-sm font-semibold text-purple-900 dark:text-purple-200">Forgatás után</p>
                                          <p className="text-xs text-purple-700 dark:text-purple-400">Hazautazás, lezárás</p>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                  <div className="mt-3 p-2 rounded bg-purple-200/50 dark:bg-purple-800/30">
                                    <p className="text-xs text-purple-800 dark:text-purple-300">
                                      <strong>Összesen:</strong> {(selectedRow.minutesBefore ?? 0) + (selectedRow.minutesAfter ?? 0)} perc extra időszak
                                    </p>
                                  </div>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        )}

                        {/* Indoklás / Korrekció section - only show if there's content */}
                        {((selectedRow.correctedHours && selectedRow.correctedHours.length > 0) || (!selectedRow.fromFTV && selectedRow.reason)) && (
                          <div className="space-y-2 p-4 rounded-lg bg-muted/30">
                            {selectedRow.correctedHours && selectedRow.correctedHours.length > 0 ? (
                            <>
                            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Korrekció indoklása</Label>
                            <p className="text-sm leading-relaxed">{selectedRow.reason || <span className="italic text-muted-foreground">Nincs megjegyzés</span>}</p>
                            </>
                            ) : (
                            <>
                            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Indoklás</Label>
                            <p className="text-sm leading-relaxed">{selectedRow.reason || <span className="italic text-muted-foreground">Nincs megjegyzés</span>}</p>
                            </>
                            )}
                          </div>
                        )}

                        {(selectedRow.image_url || selectedRow.imgDriveURL) && (
                          <div className="space-y-2">
                            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                              Mellékelt kép
                            </Label>
                            {selectedRow.image_url ? (
                              attachmentBlobUrl ? (
                                <div
                                  className="relative cursor-pointer rounded-lg overflow-hidden border border-emerald-200 dark:border-emerald-700 hover:opacity-95 transition-opacity"
                                  onClick={() => setIsImageFullscreen(true)}
                                  title="Kattints a teljes képernyős nézethez"
                                >
                                  <img
                                    src={attachmentBlobUrl}
                                    alt="Mellékelt kép"
                                    className="w-full max-h-48 object-contain bg-muted/30"
                                  />
                                  <div className="absolute bottom-0 inset-x-0 bg-black/50 py-1 text-center pointer-events-none">
                                    <span className="text-white text-xs">Kattints a teljes képernyős nézethez</span>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex items-center justify-center h-24 rounded-lg bg-muted/30 border">
                                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                                </div>
                              )
                            ) : (
                              <Button
                                variant="outline"
                                size="lg"
                                className="w-full h-auto py-3 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 border-emerald-300"
                                onClick={() => {
                                  if (selectedRow.imgDriveURL) {
                                    window.open(selectedRow.imgDriveURL, '_blank', 'noopener,noreferrer')
                                  }
                                }}
                              >
                                <div className="flex items-center gap-3">
                                  <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                                    <GoogleDriveIcon className="h-5 w-5" />
                                  </div>
                                  <div className="text-left">
                                    <p className="font-medium">Kép megtekintése Google Drive-on</p>
                                    <p className="text-xs text-muted-foreground">Kattints a megnyitáshoz</p>
                                  </div>
                                  <ExternalLink className="h-4 w-4 ml-auto text-muted-foreground" />
                                </div>
                              </Button>
                            )}
                          </div>
                        )}

                        <div className="space-y-2 p-3 rounded-lg bg-muted/30 border">
                        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                          {selectedRow.fromFTV ? (
                          <>
                            <RotateCcw className="h-3 w-3" />
                            Utoljára szinkronizálva
                          </>
                          ) : (
                          <>
                            <Clock className="h-3 w-3" />
                            Rögzítés dátuma
                          </>
                          )}
                        </Label>
                        <p className="text-sm font-medium">
                          {new Date(
                          selectedRow.submittedAt
                          ).toLocaleString('hu-HU', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          })}
                        </p>
                        </div>
                    </CardContent>
                  </Card>

                  {/* BKK Verification Section */}
                  {selectedRow.bkk_verification && (
                    <BKKAlertVerificationCard bkkVerificationJson={selectedRow.bkk_verification} />
                  )}

                    {/* Teacher Section */}
                    <Card className="border-2 border-primary/20">
                      <CardHeader className="bg-primary/5 pb-4">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-lg bg-primary/10">
                            <FileText className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">Osztályfőnöki műveletek</CardTitle>
                            <CardDescription className="text-xs">A művelet az egész igazolásra vonatkozik</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="pt-6 space-y-4">
                        <Alert className="border-blue-300 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-500">
                          <AlertTitle className="text-blue-900 dark:text-blue-300 text-lg inline-flex items-center gap-2 mb-2">
                            <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            Fontos információ
                          </AlertTitle>
                          <AlertDescription className="text-blue-800 dark:text-blue-400 text-sm">
                            A jóváhagyás vagy elutasítás az <strong>egész igazolásra</strong> vonatkozik. Az egyes tanórák külön-külön nem hagyhatók jóvá vagy utasíthatók el.
                          </AlertDescription>
                        </Alert>

                        <div className="space-y-2">
                          {selectedRow.teacherNote && (
                            <>
                              <Label className="text-sm font-semibold">Osztályfőnök megjegyzése</Label>
                              <p className="text-sm text-muted-foreground rounded-md border bg-muted/30 p-3">
                                {selectedRow.teacherNote}
                              </p>
                            </>
                          )}
                        </div>

                        <Separator />

                        <div className="space-y-3">
                          <Label className="text-sm font-semibold">Jelenlegi státusz</Label>
                          <div className="flex items-center gap-2">
                            {selectedRow.allapot === 'Függőben' && (
                              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300 dark:bg-blue-900/20 text-base px-4 py-2 dark:border-blue-500 dark:text-blue-400">
                                <Clock className="h-4 w-4 mr-2" />
                                Függőben - Döntésre vár
                              </Badge>
                            )}
                            {selectedRow.allapot === 'Elfogadva' && (
                              <Badge variant="outline" className="bg-green-50 text-green-700 dark:text-green-400 dark:border-green-500 border-green-300 dark:bg-green-900/20 text-base px-4 py-2">
                                <Check className="h-4 w-4 mr-2" />
                                Elfogadva
                              </Badge>
                            )}
                            {selectedRow.allapot === 'Elutasítva' && (
                              <Badge variant="outline" className="bg-red-50 text-red-700 border-red-300 dark:bg-red-900/20 text-base px-4 py-2 dark:border-red-500 dark:text-red-400">
                                <X className="h-4 w-4 mr-2" />
                                Elutasítva
                              </Badge>
                            )}
                            {selectedRow.allapot === 'Hiánypótlásra visszaküldve' && (
                              <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-300 dark:bg-orange-900/20 text-base px-4 py-2 dark:border-orange-500 dark:text-orange-400">
                                <AlertTriangle className="h-4 w-4 mr-2" />
                                Hiánypótlásra visszaküldve
                              </Badge>
                            )}
                          </div>
                        </div>

                        {(selectedRow.allapot === 'Függőben' || selectedRow.allapot === 'Hiánypótlásra visszaküldve') ? (
                          <div className="grid grid-cols-3 gap-3 pt-4">
                            <Button
                              onClick={handleApprove}
                              size="lg"
                              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                            >
                              <Check className="h-5 w-5 mr-2" />
                              Jóváhagy
                            </Button>
                            <Button
                              onClick={() => setHianyPotlasOpen(true)}
                              size="lg"
                              className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                            >
                              <AlertTriangle className="h-5 w-5 mr-2" />
                              Hiánypótlás
                            </Button>
                            <Button
                              onClick={handleReject}
                              size="lg"
                              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                            >
                              <X className="h-5 w-5 mr-2" />
                              Elutasít
                            </Button>
                          </div>
                        ) : (
                          <div className="space-y-3 pt-4">
                            <Button
                              variant="outline"
                              size="lg"
                              className="w-full font-semibold border-2 hover:bg-blue-50 hover:border-blue-300 dark:hover:bg-blue-900/20 dark:hover:border-blue-600 transform hover:scale-105 transition-all duration-200"
                              onClick={handleResetToPending}
                            >
                              <RotateCcw className="h-5 w-5 mr-2" />
                              Visszaállítás függőben státuszra
                            </Button>
                            <Button
                              variant="outline"
                              size="lg"
                              className="w-full font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transform hover:scale-105 transition-all duration-200"
                              onClick={() => setIsSheetOpen(false)}
                            >
                              Bezár
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </ScrollArea>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <HianyPotlasDialog
        open={hianyPotlasOpen}
        onOpenChange={setHianyPotlasOpen}
        onConfirm={handleSendHianyPotlas}
        submitting={hianyPotlasSubmitting}
      />

      <AlertDialog open={confirmActionOpen} onOpenChange={setConfirmActionOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ez az igazolás hiánypótlásra vár</AlertDialogTitle>
            <AlertDialogDescription>
              Ez az igazolás jelenleg <strong>Hiánypótlásra visszaküldve</strong> státuszban van - lehet, hogy még
              a diák válaszára kell várni. Kérjük, ellenőrizd, hogy az adatok időközben helyessé váltak-e, mielőtt
              folytatod. Biztosan {pendingConfirmAction === 'Elfogadva' ? 'jóváhagyod' : 'elutasítod'} ezt az igazolást?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingConfirmAction(null)}>
              Mégse
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmAction}
              className={pendingConfirmAction === 'Elfogadva'
                ? 'bg-green-600 hover:bg-green-700 focus:ring-green-600'
                : 'bg-red-600 hover:bg-red-700 focus:ring-red-600'}
            >
              {pendingConfirmAction === 'Elfogadva' ? 'Jóváhagyás' : 'Elutasítás'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Fullscreen Image Dialog */}
      <Dialog open={isImageFullscreen} onOpenChange={setIsImageFullscreen}>
        <DialogContent className="max-w-[95vw] max-h-[95vh] p-2 flex items-center justify-center">
          {attachmentBlobUrl && (
            <img
              src={attachmentBlobUrl}
              alt="Mellékelt kép"
              className="max-w-full max-h-[90vh] object-contain rounded"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
