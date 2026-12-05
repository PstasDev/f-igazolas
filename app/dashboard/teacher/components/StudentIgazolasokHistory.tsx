'use client';

import { CalendarDays, Clock3, FileText } from 'lucide-react';
import { getIgazolasType, isMultiDayAbsence } from '@/app/dashboard/types';
import { IgazolasStatusBadge } from '@/components/ui/IgazolasStatusBadge';
import { PeriodSquaresMini } from '@/components/PeriodSquaresMini';
import { Badge } from '@/components/ui/badge';
import type { DiakjaSignle } from '@/lib/types';
import { mapApiResponseToPeriods } from '@/lib/periods';

interface StudentIgazolasokHistoryProps {
  student: DiakjaSignle;
}

function formatAbsenceDate(start: string, end: string) {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const startLabel = startDate.toLocaleDateString('hu-HU');

  if (!isMultiDayAbsence(start, end)) return startLabel;

  return `${startLabel} – ${endDate.toLocaleDateString('hu-HU')}`;
}

export function StudentIgazolasokHistory({ student }: StudentIgazolasokHistoryProps) {
  const igazolasok = [...student.igazolasok].sort(
    (a, b) => new Date(b.rogzites_datuma).getTime() - new Date(a.rogzites_datuma).getTime()
  );

  const stats = [
    { label: 'Összes', value: igazolasok.length, className: 'text-foreground' },
    {
      label: 'Függőben',
      value: igazolasok.filter((item) => item.allapot === 'Függőben').length,
      className: 'text-blue-600 dark:text-blue-400',
    },
    {
      label: 'Elfogadva',
      value: igazolasok.filter((item) => item.allapot === 'Elfogadva').length,
      className: 'text-green-600 dark:text-green-400',
    },
    {
      label: 'Elutasítva',
      value: igazolasok.filter((item) => item.allapot === 'Elutasítva').length,
      className: 'text-red-600 dark:text-red-400',
    },
    {
      label: 'Hiánypótlás',
      value: igazolasok.filter((item) => item.allapot === 'Hiánypótlásra visszaküldve').length,
      className: 'text-orange-600 dark:text-orange-400',
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((stat) => (
          <div key={stat.label} className="min-w-0 rounded-lg border bg-card px-3 py-2.5">
            <p className="truncate text-xs text-muted-foreground">{stat.label}</p>
            <p className={`mt-1 text-xl font-semibold tabular-nums ${stat.className}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <section aria-labelledby="student-igazolas-history-title" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 id="student-igazolas-history-title" className="text-base font-semibold">
            Igazolások története
          </h3>
          <span className="shrink-0 text-xs text-muted-foreground">
            {igazolasok.length} igazolás
          </span>
        </div>

        {igazolasok.length === 0 ? (
          <div className="rounded-xl border border-dashed px-4 py-10 text-center">
            <FileText className="mx-auto mb-2 h-6 w-6 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium">Nincs még igazolás</p>
            <p className="mt-1 text-xs text-muted-foreground">
              A diák beküldött igazolásai itt jelennek meg.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {igazolasok.map((igazolas) => {
              const typeConfig = getIgazolasType(igazolas.tipus.nev);
              const { originalPeriods, correctedPeriods } = mapApiResponseToPeriods(
                igazolas.eleje,
                igazolas.vege,
                undefined,
                undefined,
                igazolas.reszletes_idopontok
              );
              const note = igazolas.megjegyzes_diak?.trim() || 'Nincs megjegyzés';

              return (
                <article
                  key={igazolas.id}
                  className="rounded-xl border bg-card p-4 transition-colors hover:border-primary/40 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 space-y-2">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <CalendarDays className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                        <span>{formatAbsenceDate(igazolas.eleje, igazolas.vege)}</span>
                      </div>
                      <Badge variant="outline" className={`${typeConfig.color} max-w-full whitespace-normal text-left`}>
                        <span aria-hidden="true">{typeConfig.emoji}</span>
                        <span className="truncate">{typeConfig.name}</span>
                      </Badge>
                    </div>
                    <IgazolasStatusBadge status={igazolas.allapot} className="max-w-full" />
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="min-w-0 space-y-1.5">
                      <p className="text-xs font-medium text-muted-foreground">Érintett órák / napok</p>
                      <PeriodSquaresMini
                        hours={originalPeriods}
                        correctedHours={correctedPeriods}
                        allapot={igazolas.allapot}
                        startDate={igazolas.eleje}
                        endDate={igazolas.vege}
                      />
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <p className="text-xs font-medium text-muted-foreground">Megjegyzés</p>
                      <p className="break-words text-sm text-foreground/90">{note}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-1.5 border-t pt-3 text-xs text-muted-foreground">
                    <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                    Beküldve: {new Date(igazolas.rogzites_datuma).toLocaleDateString('hu-HU')}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
