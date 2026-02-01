"use strict";
/**
 * Synchronization Engine Implementation
 * Handles data synchronization between local and remote storage
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncEngine = void 0;
const enums_1 = require("../../types/enums");
class SyncEngine {
    constructor(storage) {
        this.syncInterval = null;
        this.isOnline = false;
        this.lastSync = new Date(0);
        this.nextSync = new Date();
        this.pendingItems = [];
        this.conflicts = [];
        this.syncInProgress = false;
        this.retryAttempts = new Map();
        this.maxRetryAttempts = 3;
        this.baseRetryDelay = 1000; // 1 second
        this.storage = storage;
        this.initializeNetworkMonitoring();
    }
    /**
     * Start synchronization process
     */
    async startSync() {
        if (this.syncInProgress) {
            throw new Error('Sync already in progress');
        }
        this.syncInProgress = true;
        const startTime = Date.now();
        let itemsSynced = 0;
        const conflicts = [];
        try {
            // Check network connectivity
            await this.checkNetworkConnectivity();
            if (!this.isOnline) {
                throw new Error('No network connectivity available');
            }
            // Get pending items to sync
            const pendingUpdates = [...this.pendingItems];
            // Sync each pending item
            for (const update of pendingUpdates) {
                try {
                    await this.syncItem(update);
                    itemsSynced++;
                    // Remove from pending items
                    this.pendingItems = this.pendingItems.filter(item => item.id !== update.id);
                }
                catch (error) {
                    // Handle sync conflicts
                    const conflict = await this.handleSyncError(update, error);
                    if (conflict) {
                        conflicts.push(conflict);
                    }
                }
            }
            // Download remote updates
            const remoteUpdates = await this.fetchRemoteUpdates();
            for (const remoteUpdate of remoteUpdates) {
                try {
                    await this.applyRemoteUpdate(remoteUpdate);
                    itemsSynced++;
                }
                catch (error) {
                    const conflict = await this.handleRemoteUpdateError(remoteUpdate, error);
                    if (conflict) {
                        conflicts.push(conflict);
                    }
                }
            }
            // Update sync status
            this.lastSync = new Date();
            this.nextSync = this.calculateNextSyncTime();
            this.conflicts = conflicts;
            const duration = Date.now() - startTime;
            return {
                success: true,
                itemsSynced,
                conflicts,
                duration,
                nextSyncTime: this.nextSync
            };
        }
        catch (error) {
            const duration = Date.now() - startTime;
            // Apply exponential backoff for retry
            this.scheduleRetry();
            return {
                success: false,
                itemsSynced,
                conflicts,
                duration,
                nextSyncTime: this.nextSync
            };
        }
        finally {
            this.syncInProgress = false;
        }
    }
    /**
     * Schedule automatic synchronization
     */
    scheduleSync(interval) {
        // Clear existing interval
        if (this.syncInterval) {
            clearInterval(this.syncInterval);
        }
        // Schedule new sync interval
        this.syncInterval = setInterval(async () => {
            try {
                await this.startSync();
            }
            catch (error) {
                console.warn('Scheduled sync failed:', error);
            }
        }, interval);
    }
    /**
     * Resolve synchronization conflicts
     */
    async resolveSyncConflicts(conflicts) {
        for (const conflict of conflicts) {
            try {
                await this.resolveConflict(conflict);
                // Remove resolved conflict
                this.conflicts = this.conflicts.filter(c => c.itemId !== conflict.itemId);
            }
            catch (error) {
                console.error(`Failed to resolve conflict for item ${conflict.itemId}:`, error);
            }
        }
    }
    /**
     * Get current synchronization status
     */
    async getSyncStatus() {
        return {
            isOnline: this.isOnline,
            lastSync: this.lastSync,
            nextSync: this.nextSync,
            pendingItems: this.pendingItems.length,
            conflicts: [...this.conflicts]
        };
    }
    /**
     * Add item to pending sync queue
     */
    async queueForSync(update) {
        // Check if item is already queued
        const existingIndex = this.pendingItems.findIndex(item => item.id === update.id);
        if (existingIndex >= 0) {
            // Update existing item
            this.pendingItems[existingIndex] = update;
        }
        else {
            // Add new item
            this.pendingItems.push(update);
        }
        // Try immediate sync if online
        if (this.isOnline && !this.syncInProgress) {
            try {
                await this.startSync();
            }
            catch (error) {
                // Sync will be retried later
                console.warn('Immediate sync failed, will retry later:', error);
            }
        }
    }
    /**
     * Stop synchronization and cleanup
     */
    async cleanup() {
        if (this.syncInterval) {
            clearInterval(this.syncInterval);
            this.syncInterval = null;
        }
    }
    // Private helper methods
    initializeNetworkMonitoring() {
        // Check initial network status
        this.checkNetworkConnectivity();
        // Monitor network changes (simplified for Node.js environment)
        if (typeof window !== 'undefined') {
            window.addEventListener('online', () => {
                this.isOnline = true;
                this.onNetworkReconnect();
            });
            window.addEventListener('offline', () => {
                this.isOnline = false;
            });
        }
        else {
            // For Node.js environment, assume online
            this.isOnline = true;
        }
    }
    async checkNetworkConnectivity() {
        try {
            // Simple connectivity check (in real implementation, this would ping the server)
            if (typeof window !== 'undefined' && navigator.onLine !== undefined) {
                this.isOnline = navigator.onLine;
            }
            else {
                // For Node.js environment, simulate network check
                this.isOnline = true;
            }
        }
        catch (error) {
            this.isOnline = false;
        }
    }
    async onNetworkReconnect() {
        // Trigger sync when network is restored
        if (this.pendingItems.length > 0 && !this.syncInProgress) {
            try {
                await this.startSync();
            }
            catch (error) {
                console.warn('Reconnect sync failed:', error);
            }
        }
    }
    async syncItem(update) {
        // Simulate API call to sync item to remote server
        await this.simulateRemoteSync(update);
    }
    async simulateRemoteSync(update) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));
        // Simulate occasional failures for testing
        if (Math.random() < 0.1) { // 10% failure rate
            throw new Error('Remote server error');
        }
        // Simulate version conflicts
        if (Math.random() < 0.05) { // 5% conflict rate
            throw new Error('Version conflict detected');
        }
    }
    async fetchRemoteUpdates() {
        // Simulate fetching updates from remote server
        await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 300));
        // Return mock remote updates
        return [
            {
                id: `remote_update_${Date.now()}`,
                operation: 'update',
                content: {
                    id: `remote_content_${Date.now()}`,
                    category: enums_1.InformationCategory.GOVERNMENT_SCHEMES,
                    language: enums_1.Language.ENGLISH,
                    content: {
                        name: 'New Remote Scheme',
                        description: 'A new scheme updated from remote server'
                    },
                    metadata: {
                        author: 'Remote Server',
                        source: 'government.in',
                        reliability: 0.9,
                        lastVerified: new Date(),
                        tags: ['remote', 'update']
                    },
                    version: 1,
                    lastUpdated: new Date()
                }
            }
        ];
    }
    async applyRemoteUpdate(update) {
        if (update.content) {
            // Check for local conflicts
            const localContent = await this.getLocalContent(update.id);
            if (localContent && update.content && update.content.version !== undefined && localContent.version >= update.content.version) {
                // Local version is newer or same, skip update
                return;
            }
            // Apply remote update to local storage
            await this.storage.updateContent([update]);
        }
    }
    async getLocalContent(id) {
        try {
            const results = await this.storage.retrieveContent({ limit: 1 });
            return results.find(item => item.id === id) || null;
        }
        catch (error) {
            return null;
        }
    }
    async handleSyncError(update, error) {
        const itemId = update.id;
        // Check retry attempts
        const attempts = this.retryAttempts.get(itemId) || 0;
        if (attempts < this.maxRetryAttempts) {
            // Schedule retry with exponential backoff
            this.retryAttempts.set(itemId, attempts + 1);
            const delay = this.baseRetryDelay * Math.pow(2, attempts);
            setTimeout(async () => {
                try {
                    await this.syncItem(update);
                    this.retryAttempts.delete(itemId);
                    // Remove from pending items
                    this.pendingItems = this.pendingItems.filter(item => item.id !== update.id);
                }
                catch (retryError) {
                    // Will be handled in next sync attempt
                }
            }, delay);
            return null; // No conflict, just retrying
        }
        // Max retries exceeded, create conflict
        this.retryAttempts.delete(itemId);
        return {
            itemId,
            localVersion: update.content?.version || 0,
            remoteVersion: 0, // Unknown remote version
            conflictType: error.message.includes('Version conflict')
                ? enums_1.ConflictType.VERSION_MISMATCH
                : enums_1.ConflictType.DATA_CORRUPTION,
            resolution: {
                strategy: 'manual'
            }
        };
    }
    async handleRemoteUpdateError(update, error) {
        const localContent = await this.getLocalContent(update.id);
        return {
            itemId: update.id,
            localVersion: localContent?.version || 0,
            remoteVersion: update.content?.version || 0,
            conflictType: enums_1.ConflictType.VERSION_MISMATCH,
            resolution: {
                strategy: 'manual'
            }
        };
    }
    async resolveConflict(conflict) {
        if (!conflict.resolution) {
            throw new Error('No resolution strategy provided');
        }
        const { strategy, resolvedContent } = conflict.resolution;
        switch (strategy) {
            case 'local':
                // Keep local version, mark as resolved
                break;
            case 'remote':
                // Accept remote version
                if (resolvedContent) {
                    await this.storage.updateContent([{
                            id: conflict.itemId,
                            content: resolvedContent,
                            operation: 'update'
                        }]);
                }
                break;
            case 'merge':
                // Apply merged content
                if (resolvedContent) {
                    await this.storage.updateContent([{
                            id: conflict.itemId,
                            content: resolvedContent,
                            operation: 'update'
                        }]);
                }
                break;
            case 'manual':
                // Manual resolution required - throw error to indicate user intervention needed
                throw new Error('Manual conflict resolution required');
            default:
                throw new Error(`Unknown resolution strategy: ${strategy}`);
        }
    }
    calculateNextSyncTime() {
        // Calculate next sync time based on current conditions
        let intervalMs = 5 * 60 * 1000; // Default 5 minutes
        // Adjust interval based on pending items
        if (this.pendingItems.length > 10) {
            intervalMs = 2 * 60 * 1000; // 2 minutes if many pending items
        }
        else if (this.pendingItems.length === 0) {
            intervalMs = 15 * 60 * 1000; // 15 minutes if no pending items
        }
        // Adjust for conflicts
        if (this.conflicts.length > 0) {
            intervalMs = Math.max(intervalMs, 10 * 60 * 1000); // At least 10 minutes if conflicts exist
        }
        return new Date(Date.now() + intervalMs);
    }
    scheduleRetry() {
        // Schedule next sync with exponential backoff
        const baseDelay = 30 * 1000; // 30 seconds base delay
        const maxDelay = 10 * 60 * 1000; // 10 minutes max delay
        const delay = Math.min(baseDelay * Math.pow(2, this.conflicts.length), maxDelay);
        this.nextSync = new Date(Date.now() + delay);
    }
    /**
     * Get sync statistics for monitoring
     */
    async getSyncStatistics() {
        // In a real implementation, these would be persisted metrics
        return {
            totalSyncs: 0,
            successfulSyncs: 0,
            failedSyncs: 0,
            averageSyncTime: 0,
            pendingItems: this.pendingItems.length,
            conflictCount: this.conflicts.length
        };
    }
    /**
     * Force sync of specific item
     */
    async forceSyncItem(itemId) {
        const pendingItem = this.pendingItems.find(item => item.id === itemId);
        if (!pendingItem) {
            return false;
        }
        try {
            await this.syncItem(pendingItem);
            // Remove from pending items
            this.pendingItems = this.pendingItems.filter(item => item.id !== itemId);
            return true;
        }
        catch (error) {
            console.error(`Force sync failed for item ${itemId}:`, error);
            return false;
        }
    }
    /**
     * Clear all pending items (use with caution)
     */
    async clearPendingItems() {
        this.pendingItems = [];
        this.retryAttempts.clear();
    }
    /**
     * Get network status
     */
    getNetworkStatus() {
        return {
            isOnline: this.isOnline,
            lastCheck: new Date()
        };
    }
}
exports.SyncEngine = SyncEngine;
//# sourceMappingURL=SyncEngine.js.map