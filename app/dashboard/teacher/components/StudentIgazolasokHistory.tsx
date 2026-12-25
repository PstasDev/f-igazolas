'use client';

import { getIgazolasType, isMultiDayAbsence } from '@/app/dashboard/types';
import { IgazolasStatusBadge } from '@/components/ui/IgazolasStatusBadge';
import { PeriodSquaresMini } from '@/components/PeriodSquaresMini';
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

  const statuses = (['Függőben', 'Hiánypótlásra visszaküldve', 'Elfogadva', 'Elutasítva'] as const)
    .map((status) => ({ status, items: igazolasok.filter((item) => item.allapot === status) }))
    .filter(({ items }) => items.length > 0);

  if (igazolasok.length === 0) {
    return (
      <div>
        <p className="font-medium">Még nincs igazolása</p>
        <p className="mt-1 text-sm text-muted-foreground">A diák beküldött igazolásai itt jelennek meg.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {statuses.map(({ status, items }) => (
        <section key={status} aria-label={status}>
          <div className="flex items-center gap-2 border-b pb-2">
            <IgazolasStatusBadge status={status} />
            <span className="text-sm tabular-nums text-muted-foreground">{items.length}</span>
          </div>
          <ul className="divide-y">
            {items.map((igazolas) => {
              const typeConfig = getIgazolasType(igazolas.tipus.nev);
              const { originalPeriods, correctedPeriods } = mapApiResponseToPeriods(
                igazolas.eleje,
                igazolas.vege,
                undefined,
                undefined,
                igazolas.reszletes_idopontok
              );
              const note = igazolas.megjegyzes_diak?.trim();

              return (
                <li key={igazolas.id} className="grid gap-x-4 gap-y-2 py-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="min-w-0">
                    <p className="font-medium">{formatAbsenceDate(igazolas.eleje, igazolas.vege)}</p>
                    <p className="text-sm text-muted-foreground">
                      {typeConfig.name} · beküldve {new Date(igazolas.rogzites_datuma).toLocaleDateString('hu-HU')}
                    </p>
                    {note && <p className="mt-1 break-words text-sm">{note}</p>}
                  </div>
                  <PeriodSquaresMini
                    hours={originalPeriods}
                    correctedHours={correctedPeriods}
                    allapot={igazolas.allapot}
                    startDate={igazolas.eleje}
                    endDate={igazolas.vege}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
