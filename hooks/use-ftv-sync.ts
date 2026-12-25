import { useState, useCallback, useEffect, useRef } from 'react';
import { apiClient } from '@/lib/api';
import { Igazolas, FTVSyncMetadata, FTVSyncType } from '@/lib/types';
import { toast } from 'sonner';

interface UseFTVSyncOptions {
  fetchFunction: (mode: 'cached' | 'live', debugPerformance?: boolean) => Promise<Igazolas[]>;
  autoSync?: boolean;
  debugPerformance?: boolean; // Enable performance debugging (for development)
  syncType?: FTVSyncType; // Specify sync type for metadata queries
  classId?: number; // Class context for class-level sync metadata
  syncEnabled?: boolean; // Disable all FTV calls for non-FTV classes
  checkFtvRegistration?: boolean; // Auto-check FTV registration before syncing
}

interface UseFTVSyncReturn {
  data: Igazolas[];
  isLoading: boolean;
  isSyncing: boolean;
  metadata: FTVSyncMetadata | null;
  error: Error | null;
  refresh: () => Promise<void>;
  syncNow: () => Promise<void>;
  isFtvRegistered: boolean | null; // null = not checked yet, true/false = checked
}

/**
 * Custom hook for managing FTV sync with caching mechanism
 * 
 * This hook implements a two-phase loading strategy:
 * 1. Fast initial load with cached data
 * 2. Background sync with live data
 * 
 * @param options - Configuration options
 * @returns Hook state and methods
 */
export function useFTVSync({
  fetchFunction,
  autoSync = true,
  debugPerformance = false,
  syncType = 'base',
  classId,
  syncEnabled = true,
  checkFtvRegistration = false,
}: UseFTVSyncOptions): UseFTVSyncReturn {
  const [data, setData] = useState<Igazolas[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [metadata, setMetadata] = useState<FTVSyncMetadata | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isFtvRegistered, setIsFtvRegistered] = useState<boolean | null>(null);
  
  // Track if initial load has been done to prevent re-runs
  const hasInitialized = useRef(false);
  const fetchFunctionRef = useRef(fetchFunction);
  // Set when a sync is requested while one is already running; consumed by
  // syncLiveData's `finally` block to trigger a follow-up run.
  const pendingSyncRef = useRef(false);
  const syncLiveDataRef = useRef<(() => Promise<Igazolas[] | undefined>) | null>(null);
  
  // Update ref when fetchFunction changes
  useEffect(() => {
    fetchFunctionRef.current = fetchFunction;
  }, [fetchFunction]);

  // Check FTV registration status
  const checkRegistration = useCallback(async () => {
    if (!checkFtvRegistration) {
      return true; // Assume registered if not checking
    }

    try {
      const profile = await apiClient.getMyProfile();
      const isRegistered = profile.ftv_registered ?? false;
      setIsFtvRegistered(isRegistered);
      
      if (!isRegistered) {
        console.log('User is not registered in FTV - skipping sync operations');
      }
      
      return isRegistered;
    } catch (err) {
      console.error('Failed to check FTV registration:', err);
      setIsFtvRegistered(false);
      return false;
    }
  }, [checkFtvRegistration]);

  // Fetch metadata about last sync
  const fetchMetadata = useCallback(async () => {
    if (!syncEnabled) {
      setMetadata(null);
      return null;
    }
    try {
      const response = await apiClient.getFTVSyncMetadata(syncType, classId);
      setMetadata(response.metadata);
      return response.metadata;
    } catch (err) {
      console.error('Failed to fetch sync metadata:', err);
      return null;
    }
  }, [syncType, classId, syncEnabled]);

  // Sync with live data in the background
  const syncLiveData = useCallback(async (background = false) => {
    if (!syncEnabled) return;
    if (isSyncing) {
      // A sync is already running - queue a follow-up run instead of silently
      // dropping this request, so a user-triggered refresh right after a
      // mutation is never lost.
      console.log('Sync already in progress, queuing a follow-up sync...');
      pendingSyncRef.current = true;
      return;
    }

    // Check FTV registration before syncing
    const isRegistered = await checkRegistration();
    if (!isRegistered) {
      console.log('User not registered in FTV - using cached mode only');
      toast.info('Csak a manuálisan rögzített igazolások láthatók');
      return;
    }
    
    try {
      setIsSyncing(true);
      const liveData = await fetchFunctionRef.current('live', debugPerformance);
      const latestMetadata = await fetchMetadata();
      const syncFailed = latestMetadata?.last_sync_status === 'failed';
      
      // Compare with existing data
      setData(prevData => {
        const hasChanges = JSON.stringify(prevData) !== JSON.stringify(liveData);
        
        if (syncFailed) {
          // The backend answered from its database because FTV itself was unreachable
          if (!background) toast.warning('Az FTV most nem érhető el, a legutóbb mentett adatokat látod');
        } else if (hasChanges) {
          toast.success('Adatok frissítve a legfrissebb információkkal');
        } else if (!background) {
          toast.success('Az adatok naprakészek');
        }
        
        return liveData;
      });
      
      return liveData;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to sync live data');
      console.error('Failed to sync live data:', error);
      toast.error('Hiba történt a szinkronizálás során');
      throw error;
    } finally {
      setIsSyncing(false);
      if (pendingSyncRef.current) {
        pendingSyncRef.current = false;
        syncLiveDataRef.current?.();
      }
    }
  }, [isSyncing, fetchMetadata, debugPerformance, checkRegistration, syncEnabled]);

  // Keep the ref in sync so the `finally` block above can trigger a
  // follow-up run without adding a circular dependency to the callback.
  useEffect(() => {
    syncLiveDataRef.current = syncLiveData;
  }, [syncLiveData]);

  // Manual refresh - reload everything
  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      const cachedData = await fetchFunctionRef.current('cached');
      setData(cachedData);
      setIsLoading(false);
      
      if (autoSync) {
        await syncLiveData();
      }
    } catch (err) {
      console.error('Failed to refresh data:', err);
      setIsLoading(false);
    }
  }, [autoSync, syncLiveData]);

  // Manual sync - trigger live data sync
  const syncNow = useCallback(async () => {
    await syncLiveData();
  }, [syncLiveData]);

  // Initial load effect - only runs ONCE
  useEffect(() => {
    if (hasInitialized.current) {
      return; // Already initialized, don't run again
    }
    
    hasInitialized.current = true;
    
    const initialize = async () => {
      try {
        // Step 1: Load cached data for fast initial render
        setIsLoading(true);
        setError(null);
        const cachedData = await fetchFunctionRef.current('cached');
        setData(cachedData);
        setIsLoading(false);
        
        // Step 2: Get metadata to inform user about sync status
        await fetchMetadata();
        
        // Step 3: Auto-sync with live data in background if enabled
        if (autoSync) {
          // Small delay to ensure UI updates with cached data first
          setTimeout(() => {
            syncLiveData(true);
          }, 100);
        }
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Failed to load data');
        setError(error);
        console.error('Failed to initialize FTV sync:', error);
        setIsLoading(false);
      }
    };

    initialize();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty deps - only run once on mount

  return {
    data,
    isLoading,
    isSyncing,
    metadata,
    error,
    refresh,
    syncNow,
    isFtvRegistered,
  };
}
