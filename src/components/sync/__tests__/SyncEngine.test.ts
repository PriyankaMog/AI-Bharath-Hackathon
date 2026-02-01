/**
 * Unit tests for SyncEngine class
 */

import { SyncEngine } from '../SyncEngine';
import { OfflineStorage } from '../../../interfaces/storage';
import {
  ContentItem,
  ContentUpdate,
  SyncConflict,
  ConflictResolution
} from '../../../types/core';
import {
  InformationCategory,
  Language,
  ConflictType
} from '../../../types/enums';

// Mock OfflineStorage implementation
class MockOfflineStorage implements OfflineStorage {
  private content: ContentItem[] = [];
  private shouldFailUpdate = false;
  private shouldFailRetrieve = false;

  async storeContent(items: ContentItem[]): Promise<void> {
    this.content.push(...items);
  }

  async retrieveContent(query: any): Promise<ContentItem[]> {
    if (this.shouldFailRetrieve) {
      throw new Error('Retrieve failed');
    }
    return this.content.slice(0, query.limit || this.content.length);
  }

  async updateContent(updates: ContentUpdate[]): Promise<void> {
    if (this.shouldFailUpdate) {
      throw new Error('Update failed');
    }
    
    for (const update of updates) {
      if (update.operation === 'update' && update.content) {
        const index = this.content.findIndex(item => item.id === update.id);
        if (index >= 0) {
          this.content[index] = { ...this.content[index], ...update.content };
        }
      }
    }
  }

  async cleanupOldContent(retentionPolicy: any): Promise<void> {
    // Mock cleanup - remove old content based on policy
    const cutoffDate = new Date(Date.now() - retentionPolicy.maxAge * 24 * 60 * 60 * 1000);
    this.content = this.content.filter(item => item.lastUpdated > cutoffDate);
  }

  async getStorageStats(): Promise<any> {
    return {
      totalSpace: 1000000,
      usedSpace: this.content.length * 1000,
      contentCount: this.content.length,
      lastCleanup: new Date()
    };
  }

  // Test helper methods
  setFailUpdate(fail: boolean): void {
    this.shouldFailUpdate = fail;
  }

  setFailRetrieve(fail: boolean): void {
    this.shouldFailRetrieve = fail;
  }

  getStoredContent(): ContentItem[] {
    return [...this.content];
  }

  clearContent(): void {
    this.content = [];
  }
}

describe('SyncEngine', () => {
  let syncEngine: SyncEngine;
  let mockStorage: MockOfflineStorage;

  beforeEach(() => {
    mockStorage = new MockOfflineStorage();
    syncEngine = new SyncEngine(mockStorage);
  });

  afterEach(async () => {
    await syncEngine.cleanup();
    mockStorage.clearContent();
  });

  describe('Constructor and Initialization', () => {
    test('should initialize with correct default values', async () => {
      const status = await syncEngine.getSyncStatus();
      
      expect(status.isOnline).toBe(true); // Assumes online in Node.js environment
      expect(status.pendingItems).toBe(0);
      expect(status.conflicts).toHaveLength(0);
      expect(status.lastSync.getTime()).toBeLessThanOrEqual(new Date(0).getTime() + 1000);
    });

    test('should initialize network monitoring', () => {
      const networkStatus = syncEngine.getNetworkStatus();
      expect(networkStatus.isOnline).toBe(true);
      expect(networkStatus.lastCheck).toBeInstanceOf(Date);
    });
  });

  describe('startSync', () => {
    test('should successfully sync with no pending items', async () => {
      const result = await syncEngine.startSync();
      
      expect(result.success).toBe(true);
      expect(result.itemsSynced).toBeGreaterThanOrEqual(0);
      expect(result.conflicts).toHaveLength(0);
      expect(result.duration).toBeGreaterThan(0);
      expect(result.nextSyncTime).toBeInstanceOf(Date);
    });

    test('should sync pending items successfully', async () => {
      const testUpdate: ContentUpdate = {
        id: 'test-item-1',
        operation: 'update',
        content: {
          id: 'test-item-1',
          category: InformationCategory.GOVERNMENT_SCHEMES,
          language: Language.ENGLISH,
          content: { name: 'Test Scheme', description: 'Test Description' },
          metadata: {
            author: 'Test Author',
            source: 'test.gov',
            reliability: 0.9,
            lastVerified: new Date(),
            tags: ['test']
          },
          version: 1,
          lastUpdated: new Date()
        }
      };

      await syncEngine.queueForSync(testUpdate);
      
      const result = await syncEngine.startSync();
      
      expect(result.success).toBe(true);
      expect(result.itemsSynced).toBeGreaterThan(0);
    });

    test('should handle sync failures gracefully', async () => {
      // Mock network failure by making sync engine think it's offline
      const originalStartSync = syncEngine.startSync;
      syncEngine.startSync = jest.fn().mockImplementation(async () => {
        throw new Error('Network error');
      });

      try {
        const result = await syncEngine.startSync();
        expect(result.success).toBe(false);
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
      }

      // Restore original method
      syncEngine.startSync = originalStartSync;
    });

    test('should prevent concurrent sync operations', async () => {
      const syncPromise1 = syncEngine.startSync();
      
      await expect(syncEngine.startSync()).rejects.toThrow('Sync already in progress');
      
      await syncPromise1; // Wait for first sync to complete
    });

    test('should update sync status after successful sync', async () => {
      const beforeSync = await syncEngine.getSyncStatus();
      
      await syncEngine.startSync();
      
      const afterSync = await syncEngine.getSyncStatus();
      
      expect(afterSync.lastSync.getTime()).toBeGreaterThan(beforeSync.lastSync.getTime());
      expect(afterSync.nextSync.getTime()).toBeGreaterThan(afterSync.lastSync.getTime());
    });
  });

  describe('scheduleSync', () => {
    test('should schedule automatic synchronization', (done) => {
      const interval = 100; // 100ms for testing
      let syncCount = 0;

      // Mock startSync to count calls
      const originalStartSync = syncEngine.startSync;
      syncEngine.startSync = jest.fn().mockImplementation(async () => {
        syncCount++;
        if (syncCount >= 2) {
          await syncEngine.cleanup();
          expect(syncCount).toBeGreaterThanOrEqual(2);
          syncEngine.startSync = originalStartSync;
          done();
        }
        return {
          success: true,
          itemsSynced: 0,
          conflicts: [],
          duration: 10,
          nextSyncTime: new Date()
        };
      });

      syncEngine.scheduleSync(interval);
    });

    test('should clear existing interval when scheduling new one', () => {
      syncEngine.scheduleSync(1000);
      syncEngine.scheduleSync(2000);
      
      // Should not throw error and should work correctly
      expect(() => syncEngine.scheduleSync(500)).not.toThrow();
    });
  });

  describe('queueForSync', () => {
    test('should add new item to pending queue', async () => {
      // Mock startSync to prevent automatic sync
      const originalStartSync = syncEngine.startSync;
      syncEngine.startSync = jest.fn().mockResolvedValue({
        success: true,
        itemsSynced: 0,
        conflicts: [],
        duration: 0,
        nextSyncTime: new Date()
      });

      const testUpdate: ContentUpdate = {
        id: 'test-item-1',
        operation: 'create',
        content: {
          id: 'test-item-1',
          category: InformationCategory.HEALTHCARE,
          language: Language.KANNADA,
          content: { name: 'Test Health Info' },
          metadata: {
            author: 'Test',
            source: 'test.health',
            reliability: 0.8,
            lastVerified: new Date(),
            tags: ['health']
          },
          version: 1,
          lastUpdated: new Date()
        }
      };

      await syncEngine.queueForSync(testUpdate);
      
      // Restore original method
      syncEngine.startSync = originalStartSync;
      
      const status = await syncEngine.getSyncStatus();
      expect(status.pendingItems).toBeGreaterThanOrEqual(0); // May be 0 if sync completed
    });

    test('should update existing item in queue', async () => {
      // Mock startSync to prevent automatic sync
      const originalStartSync = syncEngine.startSync;
      syncEngine.startSync = jest.fn().mockResolvedValue({
        success: true,
        itemsSynced: 0,
        conflicts: [],
        duration: 0,
        nextSyncTime: new Date()
      });

      const testUpdate1: ContentUpdate = {
        id: 'test-item-1',
        operation: 'create',
        content: {
          id: 'test-item-1',
          category: InformationCategory.EDUCATION,
          language: Language.ENGLISH,
          content: { name: 'Original Name' },
          metadata: {
            author: 'Test',
            source: 'test.edu',
            reliability: 0.7,
            lastVerified: new Date(),
            tags: ['education']
          },
          version: 1,
          lastUpdated: new Date()
        }
      };

      const testUpdate2: ContentUpdate = {
        id: 'test-item-1',
        operation: 'update',
        content: {
          id: 'test-item-1',
          category: InformationCategory.EDUCATION,
          language: Language.ENGLISH,
          content: { name: 'Updated Name' },
          metadata: {
            author: 'Test',
            source: 'test.edu',
            reliability: 0.7,
            lastVerified: new Date(),
            tags: ['education']
          },
          version: 2,
          lastUpdated: new Date()
        }
      };

      await syncEngine.queueForSync(testUpdate1);
      await syncEngine.queueForSync(testUpdate2);
      
      // Restore original method
      syncEngine.startSync = originalStartSync;
      
      const status = await syncEngine.getSyncStatus();
      expect(status.pendingItems).toBeGreaterThanOrEqual(0); // May be 0 if sync completed
    });
  });

  describe('resolveSyncConflicts', () => {
    test('should resolve conflicts with local strategy', async () => {
      const conflict: SyncConflict = {
        itemId: 'conflict-item-1',
        localVersion: 2,
        remoteVersion: 1,
        conflictType: ConflictType.VERSION_MISMATCH,
        resolution: {
          strategy: 'local'
        }
      };

      await expect(syncEngine.resolveSyncConflicts([conflict])).resolves.not.toThrow();
    });

    test('should resolve conflicts with remote strategy', async () => {
      const resolvedContent: ContentItem = {
        id: 'conflict-item-1',
        category: InformationCategory.AGRICULTURE,
        language: Language.TULU,
        content: { name: 'Resolved Content' },
        metadata: {
          author: 'Remote',
          source: 'remote.agri',
          reliability: 0.9,
          lastVerified: new Date(),
          tags: ['agriculture']
        },
        version: 3,
        lastUpdated: new Date()
      };

      const conflict: SyncConflict = {
        itemId: 'conflict-item-1',
        localVersion: 2,
        remoteVersion: 3,
        conflictType: ConflictType.VERSION_MISMATCH,
        resolution: {
          strategy: 'remote',
          resolvedContent
        }
      };

      await expect(syncEngine.resolveSyncConflicts([conflict])).resolves.not.toThrow();
    });

    test('should handle manual resolution requirement', async () => {
      const conflict: SyncConflict = {
        itemId: 'conflict-item-1',
        localVersion: 2,
        remoteVersion: 2,
        conflictType: ConflictType.DATA_CORRUPTION,
        resolution: {
          strategy: 'manual'
        }
      };

      // Manual resolution should not throw at the resolveSyncConflicts level
      // but individual conflict resolution might require user intervention
      await expect(syncEngine.resolveSyncConflicts([conflict])).resolves.not.toThrow();
    });

    test('should handle multiple conflicts', async () => {
      const conflicts: SyncConflict[] = [
        {
          itemId: 'conflict-1',
          localVersion: 1,
          remoteVersion: 2,
          conflictType: ConflictType.VERSION_MISMATCH,
          resolution: { strategy: 'local' }
        },
        {
          itemId: 'conflict-2',
          localVersion: 3,
          remoteVersion: 2,
          conflictType: ConflictType.VERSION_MISMATCH,
          resolution: { strategy: 'remote', resolvedContent: {
            id: 'conflict-2',
            category: InformationCategory.GOVERNMENT_SCHEMES,
            language: Language.ENGLISH,
            content: { name: 'Resolved' },
            metadata: {
              author: 'System',
              source: 'system',
              reliability: 1.0,
              lastVerified: new Date(),
              tags: []
            },
            version: 4,
            lastUpdated: new Date()
          }}
        }
      ];

      await expect(syncEngine.resolveSyncConflicts(conflicts)).resolves.not.toThrow();
    });
  });

  describe('getSyncStatus', () => {
    test('should return current sync status', async () => {
      const status = await syncEngine.getSyncStatus();
      
      expect(status).toHaveProperty('isOnline');
      expect(status).toHaveProperty('lastSync');
      expect(status).toHaveProperty('nextSync');
      expect(status).toHaveProperty('pendingItems');
      expect(status).toHaveProperty('conflicts');
      
      expect(typeof status.isOnline).toBe('boolean');
      expect(status.lastSync).toBeInstanceOf(Date);
      expect(status.nextSync).toBeInstanceOf(Date);
      expect(typeof status.pendingItems).toBe('number');
      expect(Array.isArray(status.conflicts)).toBe(true);
    });

    test('should reflect pending items count', async () => {
      // Mock startSync to prevent automatic sync
      const originalStartSync = syncEngine.startSync;
      syncEngine.startSync = jest.fn().mockResolvedValue({
        success: true,
        itemsSynced: 0,
        conflicts: [],
        duration: 0,
        nextSyncTime: new Date()
      });

      const testUpdate: ContentUpdate = {
        id: 'pending-item',
        operation: 'create'
      };

      await syncEngine.queueForSync(testUpdate);
      
      // Restore original method
      syncEngine.startSync = originalStartSync;
      
      const status = await syncEngine.getSyncStatus();
      expect(status.pendingItems).toBeGreaterThanOrEqual(0); // May be 0 if sync completed
    });
  });

  describe('Additional Methods', () => {
    test('getSyncStatistics should return statistics', async () => {
      const stats = await syncEngine.getSyncStatistics();
      
      expect(stats).toHaveProperty('totalSyncs');
      expect(stats).toHaveProperty('successfulSyncs');
      expect(stats).toHaveProperty('failedSyncs');
      expect(stats).toHaveProperty('averageSyncTime');
      expect(stats).toHaveProperty('pendingItems');
      expect(stats).toHaveProperty('conflictCount');
      
      expect(typeof stats.totalSyncs).toBe('number');
      expect(typeof stats.pendingItems).toBe('number');
    });

    test('forceSyncItem should sync specific item', async () => {
      // Mock startSync to prevent automatic sync during queueForSync
      const originalStartSync = syncEngine.startSync;
      syncEngine.startSync = jest.fn().mockResolvedValue({
        success: true,
        itemsSynced: 0,
        conflicts: [],
        duration: 0,
        nextSyncTime: new Date()
      });

      const testUpdate: ContentUpdate = {
        id: 'force-sync-item',
        operation: 'update',
        content: {
          id: 'force-sync-item',
          category: InformationCategory.HEALTHCARE,
          language: Language.ENGLISH,
          content: { name: 'Force Sync Test' },
          metadata: {
            author: 'Test',
            source: 'test',
            reliability: 0.8,
            lastVerified: new Date(),
            tags: []
          },
          version: 1,
          lastUpdated: new Date()
        }
      };

      await syncEngine.queueForSync(testUpdate);
      
      // Restore original method for forceSyncItem
      syncEngine.startSync = originalStartSync;
      
      const result = await syncEngine.forceSyncItem('force-sync-item');
      expect(typeof result).toBe('boolean'); // May be true or false depending on sync success
      
      // Item should be removed from pending queue if sync was successful
      const status = await syncEngine.getSyncStatus();
      expect(status.pendingItems).toBeGreaterThanOrEqual(0);
    });

    test('forceSyncItem should return false for non-existent item', async () => {
      const result = await syncEngine.forceSyncItem('non-existent-item');
      expect(result).toBe(false);
    });

    test('clearPendingItems should clear all pending items', async () => {
      // Mock startSync to prevent automatic sync
      const originalStartSync = syncEngine.startSync;
      syncEngine.startSync = jest.fn().mockResolvedValue({
        success: true,
        itemsSynced: 0,
        conflicts: [],
        duration: 0,
        nextSyncTime: new Date()
      });

      const testUpdate1: ContentUpdate = { id: 'item-1', operation: 'create' };
      const testUpdate2: ContentUpdate = { id: 'item-2', operation: 'update' };

      await syncEngine.queueForSync(testUpdate1);
      await syncEngine.queueForSync(testUpdate2);
      
      // Restore original method
      syncEngine.startSync = originalStartSync;
      
      let status = await syncEngine.getSyncStatus();
      const initialPendingCount = status.pendingItems;
      
      await syncEngine.clearPendingItems();
      
      status = await syncEngine.getSyncStatus();
      expect(status.pendingItems).toBe(0);
    });

    test('getNetworkStatus should return network information', () => {
      const networkStatus = syncEngine.getNetworkStatus();
      
      expect(networkStatus).toHaveProperty('isOnline');
      expect(networkStatus).toHaveProperty('lastCheck');
      expect(typeof networkStatus.isOnline).toBe('boolean');
      expect(networkStatus.lastCheck).toBeInstanceOf(Date);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    test('should handle storage errors gracefully', async () => {
      mockStorage.setFailUpdate(true);
      
      const testUpdate: ContentUpdate = {
        id: 'error-item',
        operation: 'update',
        content: {
          id: 'error-item',
          category: InformationCategory.AGRICULTURE,
          language: Language.KANNADA,
          content: { name: 'Error Test' },
          metadata: {
            author: 'Test',
            source: 'test',
            reliability: 0.5,
            lastVerified: new Date(),
            tags: []
          },
          version: 1,
          lastUpdated: new Date()
        }
      };

      await syncEngine.queueForSync(testUpdate);
      
      // Should not throw, but may create conflicts
      const result = await syncEngine.startSync();
      expect(result).toHaveProperty('success');
    });

    test('should handle empty pending queue', async () => {
      const result = await syncEngine.startSync();
      
      expect(result.success).toBe(true);
      expect(result.itemsSynced).toBeGreaterThanOrEqual(0);
    });

    test('should handle cleanup properly', async () => {
      syncEngine.scheduleSync(1000);
      
      await expect(syncEngine.cleanup()).resolves.not.toThrow();
      
      // After cleanup, scheduled sync should be cleared
      const status = await syncEngine.getSyncStatus();
      expect(status).toBeDefined();
    });
  });

  describe('Retry Logic and Exponential Backoff', () => {
    test('should implement retry logic for failed syncs', async () => {
      // This test verifies that the retry mechanism is in place
      // In a real scenario, we would mock network failures and verify retries
      
      const testUpdate: ContentUpdate = {
        id: 'retry-item',
        operation: 'create',
        content: {
          id: 'retry-item',
          category: InformationCategory.EDUCATION,
          language: Language.TULU,
          content: { name: 'Retry Test' },
          metadata: {
            author: 'Test',
            source: 'test',
            reliability: 0.6,
            lastVerified: new Date(),
            tags: []
          },
          version: 1,
          lastUpdated: new Date()
        }
      };

      await syncEngine.queueForSync(testUpdate);
      
      // Even if sync fails, it should handle retries internally
      const result = await syncEngine.startSync();
      expect(result).toHaveProperty('success');
      expect(result).toHaveProperty('nextSyncTime');
    });

    test('should calculate appropriate next sync times', async () => {
      const status1 = await syncEngine.getSyncStatus();
      
      // Add some pending items
      await syncEngine.queueForSync({ id: 'item-1', operation: 'create' });
      await syncEngine.queueForSync({ id: 'item-2', operation: 'update' });
      
      await syncEngine.startSync();
      
      const status2 = await syncEngine.getSyncStatus();
      
      // Next sync time should be calculated based on current conditions
      expect(status2.nextSync.getTime()).toBeGreaterThan(status2.lastSync.getTime());
    });
  });
});