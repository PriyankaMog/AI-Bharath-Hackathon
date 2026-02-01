/**
 * Synchronization Engine Implementation
 * Handles data synchronization between local and remote storage
 */
import { SyncEngine as ISyncEngine } from '../../interfaces/sync';
import { OfflineStorage } from '../../interfaces/storage';
import { SyncResult, SyncConflict, SyncStatus, ContentUpdate } from '../../types/core';
export declare class SyncEngine implements ISyncEngine {
    private storage;
    private syncInterval;
    private isOnline;
    private lastSync;
    private nextSync;
    private pendingItems;
    private conflicts;
    private syncInProgress;
    private retryAttempts;
    private maxRetryAttempts;
    private baseRetryDelay;
    constructor(storage: OfflineStorage);
    /**
     * Start synchronization process
     */
    startSync(): Promise<SyncResult>;
    /**
     * Schedule automatic synchronization
     */
    scheduleSync(interval: number): void;
    /**
     * Resolve synchronization conflicts
     */
    resolveSyncConflicts(conflicts: SyncConflict[]): Promise<void>;
    /**
     * Get current synchronization status
     */
    getSyncStatus(): Promise<SyncStatus>;
    /**
     * Add item to pending sync queue
     */
    queueForSync(update: ContentUpdate): Promise<void>;
    /**
     * Stop synchronization and cleanup
     */
    cleanup(): Promise<void>;
    private initializeNetworkMonitoring;
    private checkNetworkConnectivity;
    private onNetworkReconnect;
    private syncItem;
    private simulateRemoteSync;
    private fetchRemoteUpdates;
    private applyRemoteUpdate;
    private getLocalContent;
    private handleSyncError;
    private handleRemoteUpdateError;
    private resolveConflict;
    private calculateNextSyncTime;
    private scheduleRetry;
    /**
     * Get sync statistics for monitoring
     */
    getSyncStatistics(): Promise<{
        totalSyncs: number;
        successfulSyncs: number;
        failedSyncs: number;
        averageSyncTime: number;
        pendingItems: number;
        conflictCount: number;
    }>;
    /**
     * Force sync of specific item
     */
    forceSyncItem(itemId: string): Promise<boolean>;
    /**
     * Clear all pending items (use with caution)
     */
    clearPendingItems(): Promise<void>;
    /**
     * Get network status
     */
    getNetworkStatus(): {
        isOnline: boolean;
        lastCheck: Date;
    };
}
//# sourceMappingURL=SyncEngine.d.ts.map