'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, CalendarRange, ChevronRight, Download, Plus, RefreshCw, Search, Trash2, UserPlus } from 'lucide-react';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { apiClient } from '@/lib/api';
import { reportProblem } from '@/lib/problem';
import type { DiakjaCreateRequest, DiakjaSignle } from '@/lib/types';
import { cn } from '@/lib/utils';
import { StudentIgazolasokHistory } from './StudentIgazolasokHistory';

interface StudentStats {
  total: number;
  pending: number;
  revision: number;
  approved: number;
  rejected: number;
  totalHours: number;
}

type StatusFilter = 'all' | 'pending' | 'revision' | 'none';
type SortKey = 'name' | 'pending' | 'revision' | 'approved' | 'rejected' | 'total' | 'last';

const COLUMNS: Array<{ key: SortKey; label: string }> = [
  { key: 'name', label: 'Diák' },
  { key: 'pending', label: 'Függőben' },
  { key: 'revision', label: 'Hiánypótlás' },
  { key: 'approved', label: 'Jóváhagyva' },
  { key: 'rejected', label: 'Elutasítva' },
  { key: 'total', label: 'Összes' },
  { key: 'last', label: 'Utolsó aktivitás' },
];

const GRID = 'md:grid md:grid-cols-[minmax(10rem,1fr)_5.5rem_6.5rem_6rem_6rem_4.5rem_9.5rem_1.25rem] md:items-center md:gap-x-3';

const EMPTY_STUDENT: DiakjaCreateRequest = { first_name: '', last_name: '', email: '' };

const normalize = (value: string) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('hu-HU');

const nameOf = (student: DiakjaSignle) =>
  `${student.last_name || ''} ${student.first_name || ''}`.trim() || student.username;

const activityOf = (student: DiakjaSignle) =>
  student.last_action
    ? new Date(student.last_action).toLocaleDateString('hu-HU', { year: 'numeric', month: 'short', day: 'numeric' })
    : 'Még nem lépett be';

function statsOf(student: DiakjaSignle): StudentStats {
  const count = (status: string) => student.igazolasok.filter((item) => item.allapot === status).length;
  // Only absences that count officially (beleszamit) add to the hours
  const totalHours = student.igazolasok.reduce((sum, item) => item.tipus.beleszamit
    ? sum + Math.abs(new Date(item.vege).getTime() - new Date(item.eleje).getTime()) / 36e5
    : sum, 0);

  return {
    total: student.igazolasok.length,
    pending: count('Függőben'),
    revision: count('Hiánypótlásra visszaküldve'),
    approved: count('Elfogadva'),
    rejected: count('Elutasítva'),
    totalHours: Math.round(totalHours),
  };
}

export function StudentsManagementView({ classId }: { classId?: number }) {
  const [selectedStudent, setSelectedStudent] = useState<DiakjaSignle | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [students, setStudents] = useState<DiakjaSignle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: 'name', desc: false });

  // New student form state
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isAddingStudents, setIsAddingStudents] = useState(false);
  const [addErrors, setAddErrors] = useState<string[]>([]);
  const [newStudents, setNewStudents] = useState<DiakjaCreateRequest[]>([EMPTY_STUDENT]);

  const fetchStudents = useCallback(async (forceRefresh = false) => {
    try {
      if (forceRefresh) setIsRefreshing(true);
      else setIsLoading(true);
      setStudents(await apiClient.getDiakjaim(classId, forceRefresh));
    } catch (error) {
      console.error('Failed to fetch students:', error);
      reportProblem('Nem sikerült betölteni a diákokat', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [classId]);

  useEffect(() => {
    void fetchStudents();
  }, [fetchStudents]);

  const rows = useMemo(() => students.map((student) => ({ student, stats: statsOf(student) })), [students]);

  const filters: Array<{ id: StatusFilter; label: string; count: number }> = [
    { id: 'all', label: 'Mind', count: rows.length },
    { id: 'pending', label: 'Elbírálásra vár', count: rows.filter((row) => row.stats.pending > 0).length },
    { id: 'revision', label: 'Hiánypótol', count: rows.filter((row) => row.stats.revision > 0).length },
    { id: 'none', label: 'Nincs igazolása', count: rows.filter((row) => row.stats.total === 0).length },
  ];

  const visibleRows = useMemo(() => {
    const query = normalize(searchTerm.trim());
    const from = dateFrom ? new Date(`${dateFrom}T00:00:00`) : null;
    const to = dateTo ? new Date(`${dateTo}T23:59:59.999`) : null;

    const filtered = rows.filter(({ student, stats }) => {
      if (query && !normalize(`${nameOf(student)} ${student.username} ${student.email || ''}`).includes(query)) return false;
      if (statusFilter === 'pending' && !stats.pending) return false;
      if (statusFilter === 'revision' && !stats.revision) return false;
      if (statusFilter === 'none' && stats.total) return false;
      if (!from && !to) return true;
      return student.igazolasok.some((item) => {
        const submitted = new Date(item.rogzites_datuma);
        return (!from || submitted >= from) && (!to || submitted <= to);
      });
    });

    const direction = sort.desc ? -1 : 1;
    return filtered.sort((a, b) => {
      const byName = nameOf(a.student).localeCompare(nameOf(b.student), 'hu');
      if (sort.key === 'name') return direction * byName;
      const difference = sort.key === 'last'
        ? new Date(a.student.last_action || 0).getTime() - new Date(b.student.last_action || 0).getTime()
        : a.stats[sort.key] - b.stats[sort.key];
      return direction * difference || byName;
    });
  }, [rows, searchTerm, statusFilter, dateFrom, dateTo, sort]);

  const filteredStudents = visibleRows.map((row) => row.student);
  const pendingTotal = rows.reduce((sum, row) => sum + row.stats.pending, 0);
  const hasFilters = Boolean(searchTerm || statusFilter !== 'all' || dateFrom || dateTo);

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setDateFrom('');
    setDateTo('');
  };

  const sortBy = (key: SortKey) =>
    setSort((current) => ({ key, desc: current.key === key ? !current.desc : key !== 'name' }));

  const openAddDialog = () => {
    setNewStudents([EMPTY_STUDENT]);
    setAddErrors([]);
    setIsAddDialogOpen(true);
  };

  const updateNewStudent = (index: number, field: keyof DiakjaCreateRequest, value: string) =>
    setNewStudents((current) => current.map((student, i) => (i === index ? { ...student, [field]: value } : student)));

  const handleSubmitNewStudents = async () => {
    const filled = newStudents
      .map((student) => ({
        first_name: student.first_name.trim(),
        last_name: student.last_name.trim(),
        email: student.email.trim(),
      }))
      .filter((student) => student.first_name || student.last_name || student.email);

    if (filled.length === 0) {
      setAddErrors(['Adj meg legalább egy diákot.']);
      return;
    }
    const problems = filled.flatMap((student) => {
      const label = `${student.last_name} ${student.first_name}`.trim() || student.email;
      if (!student.first_name || !student.last_name || !student.email) return [`${label}: hiányzik egy adat.`];
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email)) return [`${label}: hibás e-mail-cím.`];
      return [];
    });
    if (problems.length > 0) {
      setAddErrors(problems);
      return;
    }

    try {
      setIsAddingStudents(true);
      setAddErrors([]);
      const response = await apiClient.createDiakjaim(filled, classId);
      if (response.created_count > 0) {
        toast.success(response.message);
        await fetchStudents(true);
      }
      if (response.failed_users.length > 0 || response.created_count === 0) {
        // Keep the dialog open, so the reasons stay readable
        setAddErrors(response.failed_users.length > 0 ? response.failed_users : ['Egy diákot sem sikerült létrehozni.']);
      } else {
        setIsAddDialogOpen(false);
      }
    } catch (error) {
      console.error('Failed to create students:', error);
      reportProblem('Nem sikerült létrehozni a diákokat', error);
    } finally {
      setIsAddingStudents(false);
    }
  };

  const handleExportData = (format: 'csv' | 'tsv' | 'xlsx') => {
    const data = filteredStudents.map(student => {
      const stats = statsOf(student);
      return {
        'Vezetéknév': student.last_name,
        'Keresztnév': student.first_name,
        'Felhasználónév': student.username,
        'Email': student.email || '',
        'Összes igazolás': stats.total,
        'Függőben': stats.pending,
        'Jóváhagyva': stats.approved,
        'Hiánypótlás': stats.revision,
        'Elutasítva': stats.rejected,
        'Hivatalos Mulasztás (óra)': stats.totalHours
      };
    });

    const timestamp = new Date().toISOString().split('T')[0];

    if (format === 'xlsx') {
      // Export as XLSX
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Diákok');
      XLSX.writeFile(wb, `diakok_${timestamp}.xlsx`);
    } else {
      // Export as CSV or TSV
      const separator = format === 'csv' ? ',' : '\t';
      const headers = Object.keys(data[0] || {});
      const csvRows = [
        headers.join(separator),
        ...data.map(row => headers.map(header => {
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
      link.setAttribute('download', `diakok_${timestamp}.${format}`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (isLoading) {
    return (
      <div className="min-w-0 space-y-4" role="status" aria-label="Diákok betöltése" aria-busy="true">
        <Skeleton className="h-9 w-64 max-w-full" />
        <Skeleton className="h-9 w-full" />
        <div className="divide-y border-y">
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="py-3"><Skeleton className="h-9 w-full" /></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">{students.length} diák</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {pendingTotal > 0 ? `${pendingTotal} igazolás vár elbírálásra.` : 'Nincs elbírálásra váró igazolás.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => void fetchStudents(true)} disabled={isRefreshing} aria-label="Lista frissítése" title="Frissítés">
            <RefreshCw className={cn('size-4', isRefreshing && 'animate-spin')} />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" disabled={visibleRows.length === 0}>
                <Download className="size-4" aria-hidden="true" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => handleExportData('xlsx')}>Excel (.xlsx)</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => handleExportData('csv')}>CSV</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => handleExportData('tsv')}>TSV</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button onClick={openAddDialog}>
            <UserPlus className="size-4" aria-hidden="true" />
            Új diák
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Név, felhasználónév vagy e-mail"
              aria-label="Diák keresése"
              className="pl-9"
            />
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant={dateFrom || dateTo ? 'secondary' : 'outline'} aria-label="Szűrés a beküldés ideje szerint">
                <CalendarRange className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">{dateFrom || dateTo ? `${dateFrom || '…'} – ${dateTo || '…'}` : 'Időszak'}</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="space-y-3">
              <p className="text-sm">Aki ebben az időszakban küldött be igazolást</p>
              <div className="space-y-1.5">
                <Label htmlFor="students-from">Ettől</Label>
                <Input id="students-from" type="date" value={dateFrom} max={dateTo || undefined} onChange={(event) => setDateFrom(event.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="students-to">Eddig</Label>
                <Input id="students-to" type="date" value={dateTo} min={dateFrom || undefined} onChange={(event) => setDateTo(event.target.value)} />
              </div>
            </PopoverContent>
          </Popover>
        </div>
        <div role="group" aria-label="Szűrés állapot szerint" className="flex flex-wrap gap-1">
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-pressed={statusFilter === filter.id}
              onClick={() => setStatusFilter(filter.id)}
              className={cn(
                'h-9 rounded-md px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                statusFilter === filter.id ? 'bg-foreground font-medium text-background' : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              )}
            >
              {filter.label} <span className="tabular-nums opacity-70">{filter.count}</span>
            </button>
          ))}
        </div>
      </div>

      {visibleRows.length === 0 ? (
        <div className="border-y py-10">
          <p className="font-medium">{hasFilters ? 'Egy diák sem felel meg a szűrésnek' : 'Még nincs diák az osztályban'}</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={hasFilters ? clearFilters : openAddDialog}>
            {hasFilters ? 'Szűrők törlése' : 'Diák hozzáadása'}
          </Button>
        </div>
      ) : (
        <div className="border-y">
          <div className={cn('hidden border-b py-1', GRID)} role="group" aria-label="Rendezés">
            {COLUMNS.map((column) => {
              const active = sort.key === column.key;
              const Arrow = sort.desc ? ArrowDown : ArrowUp;
              return (
                <button
                  key={column.key}
                  type="button"
                  onClick={() => sortBy(column.key)}
                  aria-label={`Rendezés: ${column.label}${active ? (sort.desc ? ', most csökkenő' : ', most növekvő') : ''}`}
                  className={cn(
                    'flex h-8 items-center gap-1 rounded text-xs hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    active ? 'font-medium text-foreground' : 'text-muted-foreground',
                    column.key !== 'name' && column.key !== 'last' && 'justify-end',
                    column.key === 'last' && 'pl-5'
                  )}
                >
                  {column.label}
                  {active && <Arrow className="size-3" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          <ul className="divide-y">
            {visibleRows.map(({ student, stats }) => (
              <li key={student.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedStudent(student);
                    setIsDetailOpen(true);
                  }}
                  className={cn('group w-full py-3 text-left transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring md:py-2.5', GRID)}
                >
                  <span className="block min-w-0">
                    <span className="block truncate font-medium">{nameOf(student)}</span>
                    <span className="block truncate text-sm text-muted-foreground">{student.email || student.username}</span>
                  </span>
                  <span className="mt-1.5 flex flex-wrap gap-x-3 text-sm md:hidden">
                    {stats.pending > 0 && <span className="font-medium text-blue-700 dark:text-blue-400">{stats.pending} függőben</span>}
                    {stats.revision > 0 && <span className="font-medium text-orange-700 dark:text-orange-400">{stats.revision} hiánypótlás</span>}
                    <span className="text-muted-foreground">{stats.total ? `${stats.total} igazolás összesen` : 'Nincs igazolása'}</span>
                  </span>
                  {([
                    ['pending', 'font-semibold text-blue-700 dark:text-blue-400'],
                    ['revision', 'font-semibold text-orange-700 dark:text-orange-400'],
                    ['approved', ''],
                    ['rejected', ''],
                    ['total', ''],
                  ] as const).map(([key, tone]) => (
                    <span key={key} className={cn('hidden text-right tabular-nums md:block', stats[key] ? tone : 'text-muted-foreground/60')}>
                      {stats[key]}
                      <span className="sr-only"> {COLUMNS.find((column) => column.key === key)?.label.toLowerCase()}</span>
                    </span>
                  ))}
                  <span className="hidden truncate pl-5 text-sm text-muted-foreground md:block">{activityOf(student)}</span>
                  <ChevronRight className="hidden size-4 text-muted-foreground md:block" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {hasFilters && visibleRows.length > 0 && (
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span>{visibleRows.length} / {students.length} diák</span>
          <Button variant="link" size="sm" className="h-auto p-0" onClick={clearFilters}>Szűrők törlése</Button>
        </div>
      )}

      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] max-w-3xl overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Új diákok</DialogTitle>
            <DialogDescription>A felhasználónév az e-mail-cím első feléből lesz.</DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              void handleSubmitNewStudents();
            }}
          >
            <div className="divide-y border-y">
              {newStudents.map((student, index) => (
                <div key={index} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.6fr)_auto]">
                  <div className="space-y-1.5">
                    <Label htmlFor={`lastName-${index}`}>Vezetéknév</Label>
                    <Input id={`lastName-${index}`} value={student.last_name} onChange={(event) => updateNewStudent(index, 'last_name', event.target.value)} placeholder="Kovács" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`firstName-${index}`}>Keresztnév</Label>
                    <Input id={`firstName-${index}`} value={student.first_name} onChange={(event) => updateNewStudent(index, 'first_name', event.target.value)} placeholder="János" />
                  </div>
                  <div className="col-span-2 row-start-2 space-y-1.5 sm:col-span-1 sm:row-start-auto">
                    <Label htmlFor={`email-${index}`}>E-mail-cím</Label>
                    <Input id={`email-${index}`} type="email" value={student.email} onChange={(event) => updateNewStudent(index, 'email', event.target.value)} placeholder="kovacs.janos@szlgbp.hu" />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`${index + 1}. sor törlése`}
                    disabled={newStudents.length === 1}
                    onClick={() => setNewStudents((current) => current.filter((_, i) => i !== index))}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => setNewStudents((current) => [...current, EMPTY_STUDENT])}>
              <Plus className="size-4" aria-hidden="true" />
              Még egy diák
            </Button>
            {addErrors.length > 0 && (
              <ul role="alert" className="space-y-1 rounded-md bg-red-50 px-3 py-2 text-sm text-red-900 dark:bg-red-950/60 dark:text-red-100">
                {addErrors.map((message, index) => <li key={index}>{message}</li>)}
              </ul>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)} disabled={isAddingStudents}>Mégse</Button>
              <Button type="submit" disabled={isAddingStudents}>
                {isAddingStudents && <Spinner className="size-4" />}
                Létrehozás
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Sheet open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <SheetContent className="w-full max-w-none gap-0 overflow-hidden p-0 sm:max-w-xl">
          {selectedStudent && (
            <div className="flex h-full min-h-0 flex-col">
              <SheetHeader className="shrink-0 border-b p-4 pr-12 sm:p-6 sm:pr-14">
                <SheetTitle className="text-xl">{nameOf(selectedStudent)}</SheetTitle>
                <SheetDescription className="break-words">
                  {selectedStudent.username}
                  {selectedStudent.email && <> · <a href={`mailto:${selectedStudent.email}`} className="underline underline-offset-4 hover:text-foreground">{selectedStudent.email}</a></>}
                  <span className="block">Utolsó aktivitás: {activityOf(selectedStudent)}</span>
                </SheetDescription>
              </SheetHeader>
              <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
                <StudentIgazolasokHistory student={selectedStudent} />
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
