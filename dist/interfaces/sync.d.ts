/**
 * Synchronization Engine Component Interfaces
 * Handles data synchronization between local and remote storage
 */
import { SyncResult, SyncConflict, SyncStatus } from '../types/core';
export interface SyncEngine {
    startSync(): Promise<SyncResult>;
    scheduleSync(interval: number): void;
    resolveSyncConflicts(conflicts: SyncConflict[]): Promise<void>;
    getSyncStatus(): Promise<SyncStatus>;
}
//# sourceMappingURL=sync.d.ts.map