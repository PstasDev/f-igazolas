'use client';

import { AdminSection } from './admin-ui';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Download } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { apiClient } from '@/lib/api';
import type { IgazolasTipus } from '@/lib/types';
import { frontendIgazolasTypeCatalog } from '@/app/dashboard/types';

const CATEGORY_LABELS: Record<string, string> = {
  egeszsegugy: 'Egészségügyi',
  verseny: 'Verseny',
  kulturalis: 'Kulturális / művészeti',
  kozlekedes: 'Közlekedés',
  tanulmanyi: 'Tanulmányi',
  csaladi: 'Családi',
  egyeb: 'Egyéb',
};

function normalizeName(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('hu-HU');
}

export function IgazolasTypeImport({ onImported }: { onImported?: () => void }) {
  const [backendTypes, setBackendTypes] = useState<IgazolasTipus[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [importingKey, setImportingKey] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importedKeys, setImportedKeys] = useState<Set<string>>(() => new Set());

  const loadTypes = useCallback(async () => {
    setLoading(true);
    setLoadingError(null);
    try {
      setBackendTypes(await apiClient.listIgazolasTipus());
    } catch (error) {
      setLoadingError(error instanceof Error ? error.message : 'Nem sikerült betölteni a backend igazolástípusait.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTypes();
  }, [loadTypes]);

  const backendNames = useMemo(
    () => new Set(backendTypes.map((type) => normalizeName(type.nev))),
    [backendTypes],
  );

  const importType = async (typeKey: string) => {
    const type = frontendIgazolasTypeCatalog.find((candidate) => candidate.key === typeKey);
    if (!type) return;

    setImportingKey(typeKey);
    setImportError(null);
    try {
      await apiClient.importFrontendIgazolasType(type);
      setImportedKeys((previous) => new Set(previous).add(typeKey));
      await loadTypes();
      onImported?.();
    } catch (error) {
      setImportError(error instanceof Error ? error.message : `Nem sikerült importálni: ${type.nev}`);
    } finally {
      setImportingKey(null);
    }
  };

  if (loading && backendTypes.length === 0) {
    return <div className="flex min-h-40 items-center justify-center"><Spinner /></div>;
  }

  return (
    <AdminSection
      title="Elérhető típusok"
      description="Az itt még hiányzó típusokat egyenként veheted fel. A meglévőket ez nem módosítja."
    >
        {loadingError && (
          <Alert variant="destructive">
            <AlertDescription>{loadingError}</AlertDescription>
          </Alert>
        )}
        {importError && (
          <Alert variant="destructive">
            <AlertDescription>{importError}</AlertDescription>
          </Alert>
        )}
        <div className="divide-y border-y">
          {frontendIgazolasTypeCatalog.map((type) => {
            const exists = backendNames.has(normalizeName(type.nev)) || importedKeys.has(type.key);
            const isImporting = importingKey === type.key;
            return (
              <div key={type.key} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-medium">{type.nev}</p>
                  <p className="text-sm text-muted-foreground">
                    {[
                      CATEGORY_LABELS[type.category] || type.category,
                      type.beleszamit ? 'beleszámít' : 'nem számít bele',
                      type.iskolaerdeku && 'iskolaérdekű',
                      type.requires_studios && 'csak stúdiósoknak',
                      type.available_tagozat && `csak ${type.available_tagozat} tagozat`,
                    ].filter(Boolean).join(' · ')}
                  </p>
                </div>
                {exists ? (
                  <span className="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground"><Check className="size-4" aria-hidden="true" /> Használatban</span>
                ) : (
                  <Button
                    size="sm"
                    className="shrink-0"
                    onClick={() => void importType(type.key)}
                    disabled={Boolean(importingKey)}
                  >
                    {isImporting ? <Spinner className="mr-2 h-4 w-4" /> : <Download className="mr-2 h-4 w-4" />}
                    Felvétel
                  </Button>
                )}
              </div>
            );
          })}
        </div>
    </AdminSection>
  );
}
