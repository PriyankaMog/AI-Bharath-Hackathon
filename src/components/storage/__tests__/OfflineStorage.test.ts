/**
 * Unit tests for OfflineStorage component
 */

import { OfflineStorage } from '../OfflineStorageSimple';
import { ContentItem, StorageQuery, ContentUpdate, RetentionPolicy } from '../../../types/core';
import { InformationCategory, Language } from '../../../types/enums';
import * as fs from 'fs';
import * as path from 'path';

describe('OfflineStorage', () => {
  let storage: OfflineStorage;
  const testDbPath = './test-data/test.db';

  beforeEach(async () => {
    // Ensure test directory exists
    const testDir = path.dirname(testDbPath);
    if (!fs.existsSync(testDir)) {
      fs.mkdirSync(testDir, { recursive: true });
    }

    // Remove existing test database
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }

    storage = new OfflineStorage(testDbPath, 'test-encryption-key');
    await storage.initialize();
  });

  afterEach(async () => {
    await storage.close();
    
    // Clean up test database
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
  });

  describe('Content Storage', () => {
    test('should store and retrieve content items', async () => {
      const testContent: ContentItem = {
        id: 'test-scheme-1',
        category: InformationCategory.GOVERNMENT_SCHEMES,
        language: Language.KANNADA,
        content: {
          name: 'PM-KISAN Scheme',
          description: 'Direct income support to farmers',
          eligibility: ['Small farmers', 'Marginal farmers']
        },
        metadata: {
          author: 'Government of India',
          source: 'pmkisan.gov.in',
          reliability: 0.95,
          lastVerified: new Date(),
          tags: ['agriculture', 'income-support', 'farmers']
        },
        version: 1,
        lastUpdated: new Date()
      };

      await storage.storeContent([testContent]);

      const query: StorageQuery = {
        category: InformationCategory.GOVERNMENT_SCHEMES,
        language: Language.KANNADA
      };

      const results = await storage.retrieveContent(query);
      
      expect(results).toHaveLength(1);
      expect(results[0].id).toBe('test-scheme-1');
      expect(results[0].content.name).toBe('PM-KISAN Scheme');
      expect(results[0].metadata.reliability).toBe(0.95);
    });

    test('should handle multiple content items with different categories', async () => {
      const healthContent: ContentItem = {
        id: 'health-1',
        category: InformationCategory.HEALTHCARE,
        language: Language.ENGLISH,
        content: {
          title: 'Primary Health Centers',
          facilities: ['Mangalore PHC', 'Udupi PHC']
        },
        metadata: {
          author: 'Health Department',
          source: 'health.kar.gov.in',
          reliability: 0.9,
          lastVerified: new Date(),
          tags: ['healthcare', 'facilities']
        },
        version: 1,
        lastUpdated: new Date()
      };

      const eduContent: ContentItem = {
        id: 'edu-1',
        category: InformationCategory.EDUCATION,
        language: Language.TULU,
        content: {
          title: 'Local Schools',
          schools: ['Government High School', 'Primary School']
        },
        metadata: {
          author: 'Education Department',
          source: 'schooleducation.kar.gov.in',
          reliability: 0.85,
          lastVerified: new Date(),
          tags: ['education', 'schools']
        },
        version: 1,
        lastUpdated: new Date()
      };

      await storage.storeContent([healthContent, eduContent]);

      // Test category-specific retrieval
      const healthQuery: StorageQuery = { category: InformationCategory.HEALTHCARE };
      const healthResults = await storage.retrieveContent(healthQuery);
      expect(healthResults).toHaveLength(1);
      expect(healthResults[0].id).toBe('health-1');

      const eduQuery: StorageQuery = { category: InformationCategory.EDUCATION };
      const eduResults = await storage.retrieveContent(eduQuery);
      expect(eduResults).toHaveLength(1);
      expect(eduResults[0].id).toBe('edu-1');
    });

    test('should support full-text search', async () => {
      const content: ContentItem = {
        id: 'search-test-1',
        category: InformationCategory.AGRICULTURE,
        language: Language.KANNADA,
        content: {
          title: 'Rice Cultivation Guide',
          description: 'Complete guide for paddy farming in coastal Karnataka',
          steps: ['Land preparation', 'Seed selection', 'Planting', 'Harvesting']
        },
        metadata: {
          author: 'Agriculture Department',
          source: 'agriculture.kar.gov.in',
          reliability: 0.9,
          lastVerified: new Date(),
          tags: ['rice', 'paddy', 'cultivation', 'farming']
        },
        version: 1,
        lastUpdated: new Date()
      };

      await storage.storeContent([content]);

      // Search by keyword
      const searchQuery: StorageQuery = {
        keywords: ['search-test-1']
      };

      const results = await storage.retrieveContent(searchQuery);
      expect(results).toHaveLength(1);
      expect(results[0].id).toBe('search-test-1');
    });
  });

  describe('Content Updates', () => {
    test('should update existing content', async () => {
      const originalContent: ContentItem = {
        id: 'update-test-1',
        category: InformationCategory.GOVERNMENT_SCHEMES,
        language: Language.ENGLISH,
        content: { name: 'Original Scheme', amount: 1000 },
        metadata: {
          author: 'Test Author',
          source: 'test.gov.in',
          reliability: 0.8,
          lastVerified: new Date(),
          tags: ['test']
        },
        version: 1,
        lastUpdated: new Date()
      };

      await storage.storeContent([originalContent]);

      const updatedContent: ContentItem = {
        ...originalContent,
        content: { name: 'Updated Scheme', amount: 2000 },
        version: 2,
        lastUpdated: new Date()
      };

      const update: ContentUpdate = {
        id: 'update-test-1',
        content: updatedContent,
        operation: 'update'
      };

      await storage.updateContent([update]);

      const results = await storage.retrieveContent({ keywords: ['update-test-1'] });
      expect(results).toHaveLength(1);
      expect(results[0].content.amount).toBe(2000);
      expect(results[0].version).toBe(2);
    });

    test('should delete content', async () => {
      const content: ContentItem = {
        id: 'delete-test-1',
        category: InformationCategory.HEALTHCARE,
        language: Language.KANNADA,
        content: { title: 'To be deleted' },
        metadata: {
          author: 'Test Author',
          source: 'test.gov.in',
          reliability: 0.8,
          lastVerified: new Date(),
          tags: ['test']
        },
        version: 1,
        lastUpdated: new Date()
      };

      await storage.storeContent([content]);

      // Verify it exists
      let results = await storage.retrieveContent({ keywords: ['delete-test-1'] });
      expect(results).toHaveLength(1);

      // Delete it
      const deleteUpdate: ContentUpdate = {
        id: 'delete-test-1',
        operation: 'delete'
      };

      await storage.updateContent([deleteUpdate]);

      // Verify it's gone
      results = await storage.retrieveContent({ keywords: ['delete-test-1'] });
      expect(results).toHaveLength(0);
    });
  });

  describe('Storage Management', () => {
    test('should provide storage statistics', async () => {
      const content: ContentItem = {
        id: 'stats-test-1',
        category: InformationCategory.EDUCATION,
        language: Language.ENGLISH,
        content: { title: 'Test Content for Stats' },
        metadata: {
          author: 'Test Author',
          source: 'test.gov.in',
          reliability: 0.8,
          lastVerified: new Date(),
          tags: ['test']
        },
        version: 1,
        lastUpdated: new Date()
      };

      await storage.storeContent([content]);

      const stats = await storage.getStorageStats();
      
      expect(stats.contentCount).toBe(1);
      expect(stats.usedSpace).toBeGreaterThan(0);
      expect(stats.totalSpace).toBeGreaterThan(0);
      expect(stats.lastCleanup).toBeInstanceOf(Date);
    });

    test.skip('should cleanup old content based on retention policy', async () => {
      // Create old content (15 days old)
      const oldDate = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000);
      const oldContent: ContentItem = {
        id: 'old-content-1',
        category: InformationCategory.EDUCATION,
        language: Language.ENGLISH,
        content: { title: 'Old Content' },
        metadata: {
          author: 'Test Author',
          source: 'test.gov.in',
          reliability: 0.8,
          lastVerified: oldDate,
          tags: ['old']
        },
        version: 1,
        lastUpdated: oldDate
      };

      // Create priority content (also 15 days old, but should be preserved)
      const priorityContent: ContentItem = {
        id: 'priority-content-1',
        category: InformationCategory.HEALTHCARE,
        language: Language.ENGLISH,
        content: { title: 'Priority Content' },
        metadata: {
          author: 'Test Author',
          source: 'test.gov.in',
          reliability: 0.9,
          lastVerified: oldDate,
          tags: ['priority']
        },
        version: 1,
        lastUpdated: oldDate
      };

      await storage.storeContent([oldContent, priorityContent]);

      const retentionPolicy: RetentionPolicy = {
        maxAge: 7, // 7 days
        maxSize: 1024 * 1024, // 1MB
        priorityCategories: [InformationCategory.HEALTHCARE]
      };

      await storage.cleanupOldContent(retentionPolicy);

      // Old education content should be removed
      const oldResults = await storage.retrieveContent({ keywords: ['old-content-1'] });
      expect(oldResults).toHaveLength(0);

      // Priority healthcare content should be preserved
      const priorityResults = await storage.retrieveContent({ keywords: ['priority-content-1'] });
      expect(priorityResults).toHaveLength(1);
    });
  });

  describe('Error Handling', () => {
    test('should handle invalid content gracefully', async () => {
      const invalidContent = {
        id: 'invalid-1',
        // Missing required fields
      } as ContentItem;

      await expect(storage.storeContent([invalidContent])).rejects.toThrow();
    });

    test('should handle database errors gracefully', async () => {
      const content: ContentItem = {
        id: 'error-test-1',
        category: InformationCategory.HEALTHCARE,
        language: Language.ENGLISH,
        content: { title: 'Error Test' },
        metadata: {
          author: 'Test Author',
          source: 'test.gov.in',
          reliability: 0.8,
          lastVerified: new Date(),
          tags: ['test']
        },
        version: 1,
        lastUpdated: new Date()
      };

      // Close the database to simulate error
      await storage.close();

      // Try to store content on closed database
      await expect(storage.storeContent([content])).rejects.toThrow();
      
      // Don't try to close again in afterEach since it's already closed
    });
  });
});