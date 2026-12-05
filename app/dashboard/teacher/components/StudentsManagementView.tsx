'use client';

import { useCallback, useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Eye, 
  Plus, 
  UserPlus, 
  Search,
  Download,
  RefreshCw,
  Trash2,
  ChevronDown
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import RubberSegment from '@/components/RubberSegment';
import { StudentIgazolasokHistory } from './StudentIgazolasokHistory';
import { apiClient } from '@/lib/api';
import { DiakjaSignle, DiakjaCreateRequest } from '@/lib/types';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';
import { Skeleton } from '@/components/ui/skeleton';
import * as XLSX from 'xlsx';

interface StudentStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  totalHours: number;
}

export function StudentsManagementView({ classId }: { classId?: number }) {
  const [selectedStudent, setSelectedStudent] = useState<DiakjaSignle | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [students, setStudents] = useState<DiakjaSignle[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<DiakjaSignle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'pending' | 'none'>('all');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  
  // New student form state
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isAddingStudents, setIsAddingStudents] = useState(false);
  const [newStudents, setNewStudents] = useState<DiakjaCreateRequest[]>([
    { first_name: '', last_name: '', email: '' }
  ]);

  // Bulk operations - TODO: Implement bulk operations in future
  // const [selectedStudentIds, setSelectedStudentIds] = useState<Set<number>>(new Set());

  const fetchStudents = useCallback(async (forceRefresh = false) => {
    try {
      if (forceRefresh) setIsRefreshing(true);
      else setIsLoading(true);
      const studentsData = await apiClient.getDiakjaim(classId, forceRefresh);
      setStudents(studentsData);
      setFilteredStudents(studentsData);
    } catch (error) {
      console.error('Failed to fetch students:', error);
      toast.error('Hiba történt a diákok betöltésekor');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [classId]);

  useEffect(() => {
    void fetchStudents();
  }, [fetchStudents]);

  // Filter students based on search and status
  useEffect(() => {
    let filtered = students;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(student =>
        `${student.first_name} ${student.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.username.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(student => {
        const pendingCount = student.igazolasok.filter(i => i.allapot === 'Függőben').length;
        const totalCount = student.igazolasok.length;

        switch (statusFilter) {
          case 'pending':
            return pendingCount > 0;
          case 'active':
            return totalCount > 0;
          case 'none':
            return totalCount === 0;
          default:
            return true;
        }
      });
    }

    // Date range filter - filter students by their igazolások dates
    if (dateFrom || dateTo) {
      filtered = filtered.filter(student => {
        if (student.igazolasok.length === 0) return false;
        
        return student.igazolasok.some(igazolas => {
          const igazolasDate = new Date(igazolas.rogzites_datuma);
          let isValid = true;
          
          if (dateFrom) {
            const fromDate = new Date(dateFrom);
            isValid = isValid && igazolasDate >= fromDate;
          }
          
          if (dateTo) {
            const toDate = new Date(dateTo);
            toDate.setHours(23, 59, 59, 999); // Include the entire end date
            isValid = isValid && igazolasDate <= toDate;
          }
          
          return isValid;
        });
      });
    }

    setFilteredStudents(filtered);
  }, [students, searchTerm, statusFilter, dateFrom, dateTo]);

  const calculateStudentStats = (student: DiakjaSignle): StudentStats => {
    const igazolasok = student.igazolasok;
    
    const totalHours = igazolasok.reduce((sum, i) => {
      // Only count hours from igazolások where beleszamit is true (hivatalos mulasztás)
      if (i.tipus.beleszamit) {
        const start = new Date(i.eleje);
        const end = new Date(i.vege);
        const hours = Math.abs(end.getTime() - start.getTime()) / 36e5;
        return sum + hours;
      }
      return sum;
    }, 0);

    return {
      total: igazolasok.length,
      pending: igazolasok.filter(i => i.allapot === 'Függőben').length,
      approved: igazolasok.filter(i => i.allapot === 'Elfogadva').length,
      rejected: igazolasok.filter(i => i.allapot === 'Elutasítva').length,
      totalHours: Math.round(totalHours),
    };
  };

  const handleViewStudent = (student: DiakjaSignle) => {
    setSelectedStudent(student);
    setIsDetailOpen(true);
  };

  const handleAddStudent = () => {
    setNewStudents([{ first_name: '', last_name: '', email: '' }]);
    setIsAddDialogOpen(true);
  };

  const handleStudentInputChange = (index: number, field: keyof DiakjaCreateRequest, value: string) => {
    const updated = [...newStudents];
    updated[index] = { ...updated[index], [field]: value };
    setNewStudents(updated);
  };

  const handleAddStudentRow = () => {
    setNewStudents([...newStudents, { first_name: '', last_name: '', email: '' }]);
  };

  const handleRemoveStudentRow = (index: number) => {
    if (newStudents.length > 1) {
      const updated = newStudents.filter((_, i) => i !== index);
      setNewStudents(updated);
    }
  };

  const handleSubmitNewStudents = async () => {
    // Validate inputs
    const validStudents = newStudents.filter(student => 
      student.first_name.trim() && 
      student.last_name.trim() && 
      student.email.trim()
    );

    if (validStudents.length === 0) {
      toast.error('Legalább egy diákot ki kell tölteni!');
      return;
    }

    // Validate emails
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const invalidEmails = validStudents.filter(student => !emailRegex.test(student.email));
    if (invalidEmails.length > 0) {
      toast.error('Érvénytelen email cím(ek) találhatók!');
      return;
    }

    try {
      setIsAddingStudents(true);
      const response = await apiClient.createDiakjaim(validStudents, classId);
      
      if (response.created_count > 0) {
        toast.success(response.message);
        setIsAddDialogOpen(false);
        await fetchStudents(true); // Refresh the list without showing a full-page loader
      } else {
        toast.warning('Nem sikerült diákokat létrehozni');
      }

      if (response.failed_users.length > 0) {
        console.warn('Failed users:', response.failed_users);
        // Show detailed error messages
        response.failed_users.forEach((error, index) => {
          setTimeout(() => toast.error(`Hiba: ${error}`), index * 1000);
        });
      }
    } catch (error) {
      console.error('Failed to create students:', error);
      toast.error('Hiba történt a diákok létrehozásakor');
    } finally {
      setIsAddingStudents(false);
    }
  };

  const handleExportData = (format: 'csv' | 'tsv' | 'xlsx') => {
    const data = filteredStudents.map(student => {
      const stats = calculateStudentStats(student);
      return {
        'Vezetéknév': student.last_name,
        'Keresztnév': student.first_name,
        'Felhasználónév': student.username,
        'Email': student.email || '',
        'Összes igazolás': stats.total,
        'Függőben': stats.pending,
        'Jóváhagyva': stats.approved,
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
    
    toast.success(`Adatok exportálva ${format.toUpperCase()} formátumban!`);
  };

  const totalStats = {
    totalStudents: students.length,
    studentsWithPending: students.filter(s => s.igazolasok.some(i => i.allapot === 'Függőben')).length,
    totalIgazolasok: students.reduce((sum, s) => sum + s.igazolasok.length, 0),
    totalPendingIgazolasok: students.reduce((sum, s) => sum + s.igazolasok.filter(i => i.allapot === 'Függőben').length, 0),
  };

  if (isLoading) {
    return (
      <div className="min-w-0 space-y-6" role="status" aria-label="Diákok betöltése" aria-busy="true">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {['students', 'pending-students', 'all-records', 'pending-records'].map((key) => (
            <Card key={key}>
              <CardContent className="space-y-2 p-4 sm:pt-6">
                <Skeleton className="h-7 w-12" />
                <Skeleton className="h-3 w-24 max-w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Card>
          <CardContent className="space-y-3 p-4 sm:p-6">
            <Skeleton className="h-9 w-full sm:max-w-sm" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-56 max-w-full" />
          </CardHeader>
          <CardContent className="space-y-3">
            {['row-1', 'row-2', 'row-3', 'row-4'].map((key) => (
              <Skeleton key={key} className="h-14 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card>
          <CardContent className="p-4 sm:pt-6">
            <div className="text-xl font-bold tabular-nums sm:text-2xl">{totalStats.totalStudents}</div>
            <p className="text-xs text-muted-foreground">Összes diák</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 sm:pt-6">
            <div className="text-xl font-bold tabular-nums text-orange-600 sm:text-2xl">{totalStats.studentsWithPending}</div>
            <p className="text-xs text-muted-foreground">Függőben lévő diák</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 sm:pt-6">
            <div className="text-xl font-bold tabular-nums sm:text-2xl">{totalStats.totalIgazolasok}</div>
            <p className="text-xs text-muted-foreground">Összes igazolás</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 sm:pt-6">
            <div className="text-xl font-bold tabular-nums text-orange-600 sm:text-2xl">{totalStats.totalPendingIgazolasok}</div>
            <p className="text-xs text-muted-foreground">Függőben lévő igazolás</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="list" className="w-full">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList className="w-full sm:w-fit">
            <TabsTrigger value="list">Diákok listája</TabsTrigger>
          </TabsList>
          
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchStudents(true)}
              disabled={isLoading || isRefreshing}
              className="w-full sm:w-auto"
            >
              <RefreshCw className={`h-4 w-4 sm:mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              Frissítés
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full sm:w-auto"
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
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" onClick={handleAddStudent} className="col-span-2 w-full sm:col-span-1 sm:w-auto">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Diák hozzáadása
                </Button>
              </DialogTrigger>
              <DialogContent className="max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] max-w-2xl overflow-y-auto sm:w-full">
                <DialogHeader>
                  <DialogTitle>Új diákok hozzáadása</DialogTitle>
                  <DialogDescription>
                    Adja meg az új diákok adatait. Az email címből automatikusan generálódik a felhasználónév.
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4">
                  {newStudents.map((student, index) => (
                    <div key={index} className="grid grid-cols-1 items-end gap-3 rounded-lg border p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.4fr)_auto] sm:p-4">
                      <div className="min-w-0">
                        <Label htmlFor={`lastName-${index}`}>Vezetéknév</Label>
                        <Input
                          id={`lastName-${index}`}
                          value={student.last_name}
                          onChange={(e) => handleStudentInputChange(index, 'last_name', e.target.value)}
                          placeholder="Kovács"
                        />
                      </div>
                      <div className="min-w-0">
                        <Label htmlFor={`firstName-${index}`}>Keresztnév</Label>
                        <Input
                          id={`firstName-${index}`}
                          value={student.first_name}
                          onChange={(e) => handleStudentInputChange(index, 'first_name', e.target.value)}
                          placeholder="János"
                        />
                      </div>
                      <div className="min-w-0">
                        <Label htmlFor={`email-${index}`}>Email</Label>
                        <Input
                          id={`email-${index}`}
                          type="email"
                          value={student.email}
                          onChange={(e) => handleStudentInputChange(index, 'email', e.target.value)}
                          placeholder="kovacs.janos@example.com"
                        />
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => handleRemoveStudentRow(index)}
                        disabled={newStudents.length === 1}
                        aria-label={`Diák sorának eltávolítása: ${index + 1}. sor`}
                        className="justify-self-end"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddStudentRow}
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    További diák hozzáadása
                  </Button>
                </div>

                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsAddDialogOpen(false)}
                    className="w-full sm:w-auto"
                  >
                    Mégse
                  </Button>
                  <Button
                    onClick={handleSubmitNewStudents}
                    disabled={isAddingStudents}
                    className="w-full sm:w-auto"
                  >
                    {isAddingStudents && <Spinner className="mr-2 h-4 w-4" />}
                    Diákok létrehozása
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <TabsContent value="list" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <div className="min-w-0 flex-1">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Keresés név, email vagy felhasználónév alapján..."
                      aria-label="Keresés név, email vagy felhasználónév alapján"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8"
                    />
                  </div>
                </div>
                <div className="w-full min-w-0 sm:w-auto">
                  <RubberSegment
                    aria-label="Diákok szűrése igazolás alapján"
                    value={statusFilter}
                    onChange={(value) => setStatusFilter(value as typeof statusFilter)}
                    size="lg"
                    inset={0}
                    trackColor="var(--muted)"
                    thumbColor="var(--background)"
                    textColor="var(--muted-foreground)"
                    activeTextColor="var(--foreground)"
                    className="w-full sm:w-[320px]"
                    items={[
                      { value: 'all', label: 'Mind' },
                      { value: 'pending', label: 'Függő' },
                      { value: 'active', label: 'Aktív' },
                      { value: 'none', label: 'Nincs' },
                    ]}
                  />
                </div>
              </div>
              
              {/* Date Range Filter */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="student-date-from" className="text-sm font-medium">Igazolások ettől</Label>
                  <Input
                    id="student-date-from"
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="student-date-to" className="text-sm font-medium">Igazolások eddig</Label>
                  <Input
                    id="student-date-to"
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-full"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Students Table */}
          <Card>
            <CardHeader>
              <CardTitle>Diákok kezelése</CardTitle>
              <CardDescription>
                Összesen: {filteredStudents.length} diák {searchTerm || statusFilter !== 'all' || dateFrom || dateTo ? `(${students.length} diákból szűrve)` : ''}
              </CardDescription>
            </CardHeader>
            <CardContent className="min-w-0 p-0 sm:p-6">
              <div className="hidden w-full overflow-x-auto md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="sticky left-0 z-10 bg-background min-w-[200px]">Név</TableHead>
                      <TableHead className="hidden lg:table-cell min-w-[180px]">Felhasználónév</TableHead>
                      <TableHead className="hidden xl:table-cell min-w-[250px]">Email</TableHead>
                      <TableHead className="text-center min-w-[100px]">Függő</TableHead>
                      <TableHead className="hidden md:table-cell min-w-[140px]">Utolsó művelet</TableHead>
                      <TableHead className="sticky right-0 z-10 bg-background text-center min-w-[70px]">
                        <span className="sr-only">Műveletek</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                          Nincs megjeleníthető diák
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredStudents.map((student) => {
                        const stats = calculateStudentStats(student);
                        
                        return (
                          <TableRow key={student.id} className="hover:bg-accent/50">
                            <TableCell className="sticky left-0 z-10 bg-background font-medium select-text">
                              <div className="flex flex-col">
                                <span className="whitespace-nowrap">
                                  {student.last_name} {student.first_name}
                                </span>
                                <span className="text-xs text-muted-foreground lg:hidden whitespace-nowrap">
                                  @{student.username}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="hidden lg:table-cell font-mono text-sm select-text">
                              <span className="whitespace-nowrap">
                                {student.username}
                              </span>
                            </TableCell>
                            <TableCell className="hidden xl:table-cell text-sm text-muted-foreground select-text">
                              <span className="whitespace-nowrap" title={student.email || 'Nincs email'}>
                                {student.email || 'Nincs email'}
                              </span>
                            </TableCell>
                            <TableCell className="text-center select-text">
                              {stats.pending > 0 ? (
                                <div className="inline-flex items-center justify-center min-w-[60px] px-3 py-1.5 rounded-md bg-orange-500/10 dark:bg-orange-500/20 border border-orange-500/30">
                                  <span className="text-lg font-bold text-orange-600 dark:text-orange-500 tabular-nums">
                                    {stats.pending}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-sm text-muted-foreground tabular-nums">0</span>
                              )}
                            </TableCell>
                            <TableCell className="hidden md:table-cell text-sm text-muted-foreground select-text">
                              {student.last_action ? (
                                <div className="flex flex-col whitespace-nowrap">
                                  <span className="font-medium text-foreground">
                                    {new Date(student.last_action).toLocaleDateString('hu-HU', {
                                      month: 'short',
                                      day: 'numeric',
                                    })}
                                  </span>
                                  <span className="text-xs">
                                    {new Date(student.last_action).toLocaleTimeString('hu-HU', {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </span>
                                </div>
                              ) : (
                                <span className="italic">Soha nem jelentkezett be</span>
                              )}
                            </TableCell>
                            <TableCell className="sticky right-0 z-10 bg-background">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleViewStudent(student)}
                                className="h-8 w-8 p-0"
                                title="Diák megtekintése"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
              
              <div className="space-y-3 px-4 pb-4 md:hidden">
                {filteredStudents.length === 0 ? (
                  <div className="py-8 text-center text-sm text-muted-foreground">
                    Nincs megjeleníthető diák
                  </div>
                ) : filteredStudents.map((student) => {
                  const stats = calculateStudentStats(student);
                  const displayName = `${student.last_name || ''} ${student.first_name || ''}`.trim() || student.username;

                  return (
                    <button
                      key={student.id}
                      type="button"
                      onClick={() => handleViewStudent(student)}
                      aria-label={`Diák megtekintése: ${displayName}`}
                      className="w-full rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary/40 hover:bg-accent/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div className="flex min-w-0 items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{displayName}</p>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {student.email || `@${student.username}`}
                          </p>
                        </div>
                        <Eye className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      </div>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs">
                        <span className={stats.pending > 0 ? 'font-medium text-orange-600 dark:text-orange-400' : 'text-muted-foreground'}>
                          {stats.pending > 0 ? `${stats.pending} függő igazolás` : 'Nincs függő igazolás'}
                        </span>
                        <span className="text-muted-foreground">
                          {student.last_action
                            ? `Utolsó aktivitás: ${new Date(student.last_action).toLocaleDateString('hu-HU')}`
                            : 'Még nem jelentkezett be'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Student Detail Sheet */}
      <Sheet open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <SheetContent className="w-full max-w-none overflow-hidden p-0 sm:max-w-2xl">
          {selectedStudent && (
            <div className="flex h-full min-h-0 flex-col">
              <SheetHeader className="shrink-0 border-b bg-background p-4 pr-12 sm:p-6 sm:pr-14">
                <SheetTitle>
                  {`${selectedStudent.last_name || ''} ${selectedStudent.first_name || ''}`.trim() || selectedStudent.username}
                </SheetTitle>
                <SheetDescription>
                  @{selectedStudent.username} • {selectedStudent.email || 'Nincs email'}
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
