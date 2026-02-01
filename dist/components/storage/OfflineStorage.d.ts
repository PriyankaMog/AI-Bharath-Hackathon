/**
 * Offline Storage System Implementation
 * Handles local data storage with SQLite, encryption, and caching
 */
import { OfflineStorage as IOfflineStorage } from '../../interfaces/storage';
import { ContentItem, StorageQuery, ContentUpdate, RetentionPolicy, StorageStats } from '../../types/core';
export declare class OfflineStorage implements IOfflineStorage {
    private db;
    private cache;
    private encryptionKey;
    private isInitialized;
    constructor(dbPath?: string, encryptionKey?: string);
    /**
     * Initialize the database schema
     */
    initialize(): Promise<void>;
    /**
     * Store content items with encryption and compression
     */
    storeContent(content: ContentItem[]): Promise<void>;
    /**
     * Retrieve content based on query parameters
     */
    retrieveContent(query: StorageQuery): Promise<ContentItem[]>;
    /**
     * Update existing content items
     */
    updateContent(updates: ContentUpdate[]): Promise<void>;
    /**
     * Clean up old content based on retention policy
     */
    cleanupOldContent(retentionPolicy: RetentionPolicy): Promise<void>;
    /**
     * Get storage statistics
     */
    getStorageStats(): Promise<StorageStats>;
    /**
     * Close the database connection
     */
    close(): Promise<void>;
    private generateEncryptionKey;
    private encrypt;
    private decrypt;
    private calculatePriorityScore;
    private extractSearchableText;
    private decryptContentItem;
    private updateAccessStats;
    private updateStorageStats;
}
//# sourceMappingURL=OfflineStorage.d.ts.map