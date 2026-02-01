/**
 * Offline Storage System Component Interfaces
 * Handles local data storage and management
 */
import { ContentItem, StorageQuery, ContentUpdate, RetentionPolicy, StorageStats } from '../types/core';
export interface OfflineStorage {
    storeContent(content: ContentItem[]): Promise<void>;
    retrieveContent(query: StorageQuery): Promise<ContentItem[]>;
    updateContent(updates: ContentUpdate[]): Promise<void>;
    cleanupOldContent(retentionPolicy: RetentionPolicy): Promise<void>;
    getStorageStats(): Promise<StorageStats>;
}
//# sourceMappingURL=storage.d.ts.map