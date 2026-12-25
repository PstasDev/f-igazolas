'use client';

import { useMemo, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { DataTable } from '../data-table';
import { studentColumns } from '../columns';
import { apiClient } from '@/lib/api';
import { Igazolas, TanevRendje } from '@/lib/types';
import { FTVLoadingState } from '@/components/ui/ftv-loading-state';
import { FTVSyncStatus } from '@/components/ui/ftv-sync-status';
import { mapApiResponseToPeriods, getImpactedPeriods } from '@/lib/periods';
import { useFTVSync } from '@/hooks/use-ftv-sync';
import { isAttendanceRequired } from '@/lib/attendance-utils';
import { format } from 'date-fns';
import { Plus } from 'lucide-react';
import BKKLogo from '@/components/icons/BKKLogo';
import { OnboardingTour } from '@/components/onboarding/OnboardingTour';
import { TOUR_IDS, igazolasokStudentTourSteps } from '@/lib/onboarding-tours';
import { HiddenScheduleDaysNotice } from '@/app/dashboard/components/HiddenScheduleDaysNotice';

interface StudentTableViewProps {
  studentId?: string;
  filter?: 'all' | 'pending' | 'approved' | 'rejected';
}

// Helper function to map Igazolas to the format expected by columns
function mapIgazolasToTableData(igazolas: Igazolas) {
  // Use the new period calculation logic
  const { originalPeriods, correctedPeriods } = mapApiResponseToPeriods(
    igazolas.eleje,
    igazolas.vege,
    igazolas.diak_extra_ido_elotte,
    igazolas.diak_extra_ido_utana,
    igazolas.reszletes_idopontok
  );

  return {
    id: igazolas.id.toString(),
    studentId: igazolas.profile.user.id.toString(),
    studentName: `${igazolas.profile.user.last_name} ${igazolas.profile.user.first_name}`,
    studentClass: igazolas.profile.osztalyom?.nev || 'N/A',
    type: igazolas.tipus.nev,
    date: new Date(igazolas.eleje).toLocaleDateString('hu-HU'),
    startDate: igazolas.eleje,
    endDate: igazolas.vege,
    hours: originalPeriods,
    correctedHours: correctedPeriods,
    status: igazolas.allapot,
    reason: igazolas.megjegyzes_diak || igazolas.megjegyzes || 'Nincs megjegyzés',
    imageUrl: igazolas.image_url || igazolas.imgDriveURL || '',
    imgDriveURL: igazolas.imgDriveURL || undefined,
    image_url: igazolas.image_url ?? null,
    bkk_verification: igazolas.bkk_verification || undefined,
    teacherNote: igazolas.megjegyzes_tanar || '',
    submittedAt: igazolas.rogzites_datuma,
    allapot: igazolas.allapot,
    fromFTV: igazolas.ftv || false,
    minutesBefore: igazolas.diak_extra_ido_elotte || 0,
    minutesAfter: igazolas.diak_extra_ido_utana || 0,
    undoed: igazolas.undoed || false,
    ftvTobbnapos: igazolas.ftv_tobbnapos,
    ftvForgatasVegDatum: igazolas.ftv_forgatas_veg_datum,
  };
}

export function StudentTableView({ filter = 'all' }: StudentTableViewProps) {
  // Check if user is registered in FTV system
  const [isFtvRegistered, setIsFtvRegistered] = useState<boolean | null>(null);
  const [schedule, setSchedule] = useState<TanevRendje | null>(null);
  const [userProfile, setUserProfile] = useState<{ osztalyom?: { id: number; nev: string; tagozat: string; kezdes_eve: number } } | null>(null);

  useEffect(() => {
    const checkFtvRegistration = async () => {
      try {
        const profile = await apiClient.getMyProfile();
        setIsFtvRegistered(profile.ftv_registered ?? false);
        setUserProfile(profile);
        
        // Load schedule for filtering
        const now = new Date();
        const currentYear = now.getFullYear();
        const startYear = now.getMonth() >= 8 ? currentYear : currentYear - 1;
        const fromDate = `${startYear}-09-01`;
        const toDate = `${startYear + 1}-08-31`;
        
        const scheduleData = await apiClient.getTanevRendje(fromDate, toDate);
        setSchedule(scheduleData);
      } catch (error) {
        console.error('Failed to check FTV registration:', error);
        setIsFtvRegistered(false);
      }
    };

    checkFtvRegistration();
  }, []);

  // Use the FTV sync hook for optimized data loading
  // Only enable autoSync if user is FTV registered
  const {
    data: allIgazolasok,
    isLoading,
    isSyncing,
    metadata,
    syncNow,
    refresh,
  } = useFTVSync({
    fetchFunction: (mode) => apiClient.getMyIgazolas(mode),
    autoSync: isFtvRegistered ?? false, // Only auto-sync if FTV registered
    checkFtvRegistration: true, // Enable FTV registration check in the hook
    syncType: 'user', // Students use user-level sync
  });

  // Filter data based on the filter prop
  // Also filters out igazolások that fall entirely on non-attendance days or outside school hours
  const { igazolasok, hiddenCount } = useMemo(() => {
    let filtered = allIgazolasok;
    let hiddenCount = 0;
    
    // Filter out igazolások that fall entirely on non-attendance days
    if (schedule && userProfile?.osztalyom) {
      filtered = filtered.filter(i => {
        const start = new Date(i.eleje);
        const end = new Date(i.vege);
        
        // Check if at least one day requires attendance
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          const dateStr = format(d, 'yyyy-MM-dd');
          if (isAttendanceRequired(dateStr, userProfile.osztalyom, schedule)) {
            return true; // Has at least one attendance-required day
          }
        }
        
        return false; // All days are non-attendance days, filter it out
      });
      hiddenCount = allIgazolasok.length - filtered.length;
    }

    // Also filter out igazolások that don't overlap with any school period (0–8)
    filtered = filtered.filter(i => {
      const periods = i.reszletes_idopontok && i.reszletes_idopontok.length > 0
        ? i.reszletes_idopontok.flatMap(({ eleje, vege }) =>
            getImpactedPeriods(new Date(eleje), new Date(vege))
          )
        : getImpactedPeriods(new Date(i.eleje), new Date(i.vege));
      return periods.length > 0;
    });
    
    // Apply status filter
    if (filter === 'pending') filtered = filtered.filter(i => i.allapot === 'Függőben');
    if (filter === 'approved') filtered = filtered.filter(i => i.allapot === 'Elfogadva');
    if (filter === 'rejected') filtered = filtered.filter(i => i.allapot === 'Elutasítva');
    
    return { igazolasok: filtered, hiddenCount };
  }, [allIgazolasok, filter, schedule, userProfile]);

  // Map data to table format
  const tableData = igazolasok.map(mapIgazolasToTableData);

  // Get filter-specific title and description
  const getFilterTitle = () => {
    switch (filter) {
      case 'pending': return 'Függőben lévő igazolások';
      case 'approved': return 'Jóváhagyott igazolások';
      case 'rejected': return 'Elutasított igazolások';
      default: return 'Igazolásaim';
    }
  };

  const getFilterDescription = () => {
    switch (filter) {
      case 'pending': return 'Ellenőrzésre váró igazolások';
      case 'approved': return 'Osztályfőnök által elfogadott igazolások';
      case 'rejected': return 'Osztályfőnök által elutasított igazolások';
      default: return 'Az összes beküldött igazolásod';
    }
  };

  return (
    <div className="min-w-0 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-4 border-b" data-tour="igazolasok-student-header">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight">{getFilterTitle()}</h1>
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            <p className="text-sm text-muted-foreground">
              {getFilterDescription()}
            </p>
          </div>
        </div>
        <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
          <Button
            onClick={() => window.location.hash = 'new'}
            className="w-full bg-green-600 text-white transition-all duration-200 ease-in-out hover:scale-[1.02] hover:bg-green-700 active:scale-[0.98] dark:text-white sm:w-auto"
            data-tour="igazolasok-student-new-button"
          >
            <Plus className="mr-2 h-4 w-4" />
            Új igazolás
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full gap-2 border-blue-300 text-blue-800 hover:bg-blue-50 hover:text-blue-900 dark:border-blue-800 dark:text-blue-200 dark:hover:bg-blue-950 sm:w-auto"
            onClick={() => {
              const today = new Date();
              const localDate = [
                today.getFullYear(),
                String(today.getMonth() + 1).padStart(2, '0'),
                String(today.getDate()).padStart(2, '0'),
              ].join('-');

              sessionStorage.setItem('prefill_igazolas', JSON.stringify({
                from_bkk_quick: true,
                date: localDate,
              }));
              window.location.hash = 'new';
            }}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-sm bg-white dark:bg-slate-900">
              <BKKLogo size={20} />
            </span>
            BKK gyorsigazolás
          </Button>
        </div>
      </div>
      <div className="min-w-0" data-tour="igazolasok-student-table">
        {isLoading ? (
          <div className="py-4">
            {isFtvRegistered ? (
              <FTVLoadingState 
                variant="default"
                title="Igazolásaid betöltése"
                description="Gyors betöltés cache-elt adatokkal. Háttérben szinkronizálás folyik..."
              />
            ) : (
              <div className="flex items-center justify-center py-4">
                <div className="text-center text-muted-foreground">
                  Betöltés...
                </div>
              </div>
            )}
          </div>
        ) : (
          <DataTable 
            columns={studentColumns} 
            data={tableData}
            studentActions
            onDataChange={refresh}
            ftvSyncStatus={
              isFtvRegistered && metadata ? (
                <FTVSyncStatus
                  metadata={metadata}
                  isSyncing={isSyncing}
                  onSyncNow={syncNow}
                  compact={false}
                />
              ) : null
            }
          />
        )}
      </div>
      <HiddenScheduleDaysNotice count={hiddenCount} />
      {filter === 'all' && (
        <OnboardingTour
          tourId={TOUR_IDS.IGAZOLASOK_STUDENT}
          steps={igazolasokStudentTourSteps}
          ready={!isLoading}
        />
      )}
    </div>
  );
}
