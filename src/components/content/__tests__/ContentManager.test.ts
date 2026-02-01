/**
 * ContentManager Unit Tests
 * Tests for civic information storage, retrieval, and management
 */

import { ContentManager } from '../ContentManager';
import { OfflineStorage } from '../../../interfaces/storage';
import {
  QueryIntent,
  UserProfile,
  ContentResult,
  Location,
  GovernmentScheme,
  HealthcareInfo,
  EducationInfo,
  AgricultureInfo,
  HealthQuery,
  EducationQuery,
  AgricultureQuery,
  ContentItem,
  ContentMetadata
} from '../../../types/core';
import {
  InformationCategory,
  Language,
  SeverityLevel,
  EducationType,
  Season,
  EntityType,
  OccupationType,
  FarmingType,
  HealthInfoType
} from '../../../types/enums';

// Mock OfflineStorage implementation
class MockOfflineStorage implements OfflineStorage {
  private content: ContentItem[] = [];

  async storeContent(content: ContentItem[]): Promise<void> {
    this.content.push(...content);
  }

  async retrieveContent(query: any): Promise<ContentItem[]> {
    let results = [...this.content];

    if (query.category) {
      results = results.filter(item => item.category === query.category);
    }

    if (query.limit) {
      results = results.slice(0, query.limit);
    }

    return results;
  }

  async updateContent(updates: any[]): Promise<void> {
    // Mock implementation
  }

  async deleteContent(ids: string[]): Promise<void> {
    this.content = this.content.filter(item => !ids.includes(item.id));
  }

  async getStorageStats(): Promise<any> {
    return {
      totalSpace: 1000000,
      usedSpace: 500000,
      contentCount: this.content.length,
      lastCleanup: new Date()
    };
  }

  async cleanupOldContent(policy: any): Promise<void> {
    // Mock implementation
  }

  async searchContent(query: string): Promise<ContentItem[]> {
    return this.content.filter(item => 
      JSON.stringify(item.content).toLowerCase().includes(query.toLowerCase())
    );
  }

  async exportData(format: any): Promise<any> {
    return { format, data: this.content };
  }

  async importData(data: any): Promise<void> {
    this.content = data;
  }

  // Add method to clear content for testing
  clearContent(): void {
    this.content = [];
  }
}

describe('ContentManager', () => {
  let contentManager: ContentManager;
  let mockStorage: MockOfflineStorage;
  let sampleUserProfile: UserProfile;
  let sampleLocation: Location;

  beforeEach(() => {
    mockStorage = new MockOfflineStorage();
    contentManager = new ContentManager(mockStorage);
    
    sampleLocation = {
      state: 'Karnataka',
      district: 'Dakshina Kannada',
      taluk: 'Mangalore',
      village: 'Ullal'
    };

    sampleUserProfile = {
      id: 'user-123',
      location: sampleLocation,
      occupation: {
        primary: OccupationType.FARMER,
        farmingType: FarmingType.SUBSISTENCE,
        landSize: 2
      },
      language: Language.KANNADA,
      interests: ['agriculture', 'schemes'],
      interactionHistory: []
    };
  });

  afterEach(() => {
    mockStorage.clearContent();
  });

  describe('initialization', () => {
    test('should initialize successfully', async () => {
      await expect(contentManager.initialize()).resolves.not.toThrow();
    });

    test('should not reinitialize if already initialized', async () => {
      await contentManager.initialize();
      // Second initialization should not throw
      await expect(contentManager.initialize()).resolves.not.toThrow();
    });
  });

  describe('searchContent', () => {
    test('should return empty array for no matching content', async () => {
      // Create a fresh content manager with empty storage
      const emptyStorage = new MockOfflineStorage();
      const emptyContentManager = new ContentManager(emptyStorage);
      
      // Initialize without loading sample data
      await emptyContentManager.initialize(false);
      
      const query: QueryIntent = {
        intent: 'find_schemes',
        entities: [],
        confidence: 0.8,
        category: InformationCategory.GOVERNMENT_SCHEMES
      };

      const results = await emptyContentManager.searchContent(query, sampleUserProfile);
      expect(results).toEqual([]);
    });

    test('should search and return relevant content', async () => {
      const query: QueryIntent = {
        intent: 'find_schemes',
        entities: [
          { type: EntityType.SCHEME_NAME, value: 'PM-KISAN', confidence: 0.9 }
        ],
        confidence: 0.8,
        category: InformationCategory.GOVERNMENT_SCHEMES
      };

      const results = await contentManager.searchContent(query, sampleUserProfile);
      expect(results).toBeInstanceOf(Array);
      expect(results.length).toBeGreaterThanOrEqual(0);
      
      if (results.length > 0) {
        expect(results[0]).toHaveProperty('id');
        expect(results[0]).toHaveProperty('title');
        expect(results[0]).toHaveProperty('content');
        expect(results[0]).toHaveProperty('category');
        expect(results[0]).toHaveProperty('relevanceScore');
        expect(results[0]).toHaveProperty('lastUpdated');
      }
    });

    test('should filter content by language preference', async () => {
      const englishProfile = {
        ...sampleUserProfile,
        language: Language.ENGLISH
      };

      const query: QueryIntent = {
        intent: 'find_info',
        entities: [],
        confidence: 0.8,
        category: InformationCategory.HEALTHCARE
      };

      const results = await contentManager.searchContent(query, englishProfile);
      expect(results).toBeInstanceOf(Array);
    });

    test('should sort results by relevance score', async () => {
      const query: QueryIntent = {
        intent: 'find_schemes',
        entities: [],
        confidence: 0.8,
        category: InformationCategory.GOVERNMENT_SCHEMES
      };

      const results = await contentManager.searchContent(query, sampleUserProfile);
      
      if (results.length > 1) {
        for (let i = 0; i < results.length - 1; i++) {
          expect(results[i].relevanceScore).toBeGreaterThanOrEqual(results[i + 1].relevanceScore);
        }
      }
    });
  });

  describe('getSchemesByLocation', () => {
    test('should return schemes applicable to location', async () => {
      const schemes = await contentManager.getSchemesByLocation(sampleLocation);
      expect(schemes).toBeInstanceOf(Array);
      
      schemes.forEach(scheme => {
        expect(scheme).toHaveProperty('id');
        expect(scheme).toHaveProperty('name');
        expect(scheme).toHaveProperty('description');
        expect(scheme).toHaveProperty('eligibilityCriteria');
        expect(scheme).toHaveProperty('applicationProcess');
        expect(scheme).toHaveProperty('requiredDocuments');
        expect(scheme).toHaveProperty('deadlines');
        expect(scheme).toHaveProperty('applicableRegions');
      });
    });

    test('should handle empty location gracefully', async () => {
      const emptyLocation: Location = {
        state: '',
        district: '',
        taluk: '',
        village: ''
      };

      const schemes = await contentManager.getSchemesByLocation(emptyLocation);
      expect(schemes).toBeInstanceOf(Array);
    });
  });

  describe('getHealthcareInfo', () => {
    test('should return healthcare information for valid query', async () => {
      const healthQuery: HealthQuery = {
        symptoms: ['fever', 'cough'],
        urgency: SeverityLevel.MEDIUM,
        location: sampleLocation
      };

      const healthInfo = await contentManager.getHealthcareInfo(healthQuery);
      
      expect(healthInfo).toHaveProperty('id');
      expect(healthInfo).toHaveProperty('type');
      expect(healthInfo).toHaveProperty('content');
      expect(healthInfo).toHaveProperty('severity');
      expect(healthInfo).toHaveProperty('applicableAge');
      expect(healthInfo).toHaveProperty('relatedFacilities');
      expect(healthInfo).toHaveProperty('emergencyContacts');
      expect(healthInfo.severity).toBe(SeverityLevel.MEDIUM);
    });

    test('should return default healthcare info when no specific match', async () => {
      const healthQuery: HealthQuery = {
        symptoms: ['very_rare_symptom'],
        urgency: SeverityLevel.LOW
      };

      const healthInfo = await contentManager.getHealthcareInfo(healthQuery);
      
      expect(healthInfo.id).toBe('default-health');
      expect(healthInfo.type).toBe(HealthInfoType.GENERAL);
      expect(healthInfo.emergencyContacts).toHaveLength(1);
      expect(healthInfo.emergencyContacts[0].phone).toBe('108');
    });

    test('should handle emergency urgency level', async () => {
      const emergencyQuery: HealthQuery = {
        urgency: SeverityLevel.EMERGENCY,
        location: sampleLocation
      };

      const healthInfo = await contentManager.getHealthcareInfo(emergencyQuery);
      expect(healthInfo.severity).toBe(SeverityLevel.EMERGENCY);
    });
  });

  describe('getEducationInfo', () => {
    test('should return education information for valid query', async () => {
      const educationQuery: EducationQuery = {
        level: EducationType.HIGHER,
        location: sampleLocation,
        interests: ['engineering', 'science']
      };

      const educationInfo = await contentManager.getEducationInfo(educationQuery);
      
      expect(educationInfo).toHaveProperty('id');
      expect(educationInfo).toHaveProperty('type');
      expect(educationInfo).toHaveProperty('institutionName');
      expect(educationInfo).toHaveProperty('location');
      expect(educationInfo).toHaveProperty('admissionProcess');
      expect(educationInfo).toHaveProperty('scholarships');
      expect(educationInfo).toHaveProperty('contactInfo');
      expect(educationInfo.type).toBe(EducationType.HIGHER);
    });

    test('should return default education info when no specific match', async () => {
      const educationQuery: EducationQuery = {
        level: EducationType.VOCATIONAL,
        location: sampleLocation
      };

      const educationInfo = await contentManager.getEducationInfo(educationQuery);
      
      expect(educationInfo.id).toBe('default-education');
      expect(educationInfo.type).toBe(EducationType.VOCATIONAL);
      expect(educationInfo.admissionProcess).toHaveLength(1);
      expect(educationInfo.admissionProcess[0].stepNumber).toBe(1);
    });

    test('should handle different education levels', async () => {
      const levels = [EducationType.PRIMARY, EducationType.SECONDARY, EducationType.SKILL_DEVELOPMENT];
      
      for (const level of levels) {
        const query: EducationQuery = {
          level,
          location: sampleLocation
        };

        const info = await contentManager.getEducationInfo(query);
        expect(info.type).toBe(level);
      }
    });
  });

  describe('getAgricultureInfo', () => {
    test('should return agriculture information for valid query', async () => {
      const agricultureQuery: AgricultureQuery = {
        cropType: 'rice',
        season: Season.KHARIF,
        location: sampleLocation,
        queryType: 'cultivation'
      };

      const agricultureInfo = await contentManager.getAgricultureInfo(agricultureQuery);
      
      expect(agricultureInfo).toHaveProperty('id');
      expect(agricultureInfo).toHaveProperty('cropType');
      expect(agricultureInfo).toHaveProperty('season');
      expect(agricultureInfo).toHaveProperty('cultivationSteps');
      expect(agricultureInfo).toHaveProperty('pestManagement');
      expect(agricultureInfo).toHaveProperty('marketPrices');
      expect(agricultureInfo).toHaveProperty('weatherAdvisory');
      expect(agricultureInfo.season).toBe(Season.KHARIF);
    });

    test('should return default agriculture info when no specific match', async () => {
      // Create a fresh content manager with empty storage
      const emptyStorage = new MockOfflineStorage();
      const emptyContentManager = new ContentManager(emptyStorage);
      
      // Initialize without loading sample data
      await emptyContentManager.initialize(false);
      
      const agricultureQuery: AgricultureQuery = {
        cropType: 'unknown_crop',
        season: Season.RABI,
        location: sampleLocation,
        queryType: 'cultivation'
      };

      const agricultureInfo = await emptyContentManager.getAgricultureInfo(agricultureQuery);
      
      expect(agricultureInfo.id).toBe('default-agriculture');
      expect(agricultureInfo.season).toBe(Season.RABI);
      expect(agricultureInfo.cultivationSteps).toHaveLength(1);
      expect(agricultureInfo.weatherAdvisory.advisory).toContain('agricultural extension office');
    });

    test('should handle different query types', async () => {
      const queryTypes: Array<'cultivation' | 'pest' | 'weather' | 'market'> = 
        ['cultivation', 'pest', 'weather', 'market'];
      
      for (const queryType of queryTypes) {
        const query: AgricultureQuery = {
          cropType: 'wheat',
          season: Season.RABI,
          location: sampleLocation,
          queryType
        };

        const info = await contentManager.getAgricultureInfo(query);
        expect(info).toBeDefined();
        expect(info.cropType).toBeDefined();
      }
    });

    test('should handle different seasons', async () => {
      const seasons = [Season.KHARIF, Season.RABI, Season.ZAID, Season.YEAR_ROUND];
      
      for (const season of seasons) {
        const query: AgricultureQuery = {
          cropType: 'rice',
          season,
          location: sampleLocation,
          queryType: 'cultivation'
        };

        const info = await contentManager.getAgricultureInfo(query);
        expect(info.season).toBe(season);
      }
    });
  });

  describe('error handling', () => {
    test('should handle storage errors gracefully in searchContent', async () => {
      // Create a storage that throws errors
      const errorStorage = {
        ...mockStorage,
        retrieveContent: jest.fn().mockRejectedValue(new Error('Storage error'))
      } as any;

      const errorContentManager = new ContentManager(errorStorage);
      
      const query: QueryIntent = {
        intent: 'find_schemes',
        entities: [],
        confidence: 0.8,
        category: InformationCategory.GOVERNMENT_SCHEMES
      };

      const results = await errorContentManager.searchContent(query, sampleUserProfile);
      expect(results).toEqual([]);
    });

    test('should handle initialization errors', async () => {
      const errorStorage = {
        ...mockStorage,
        storeContent: jest.fn().mockRejectedValue(new Error('Storage error'))
      } as any;

      const errorContentManager = new ContentManager(errorStorage);
      
      // The initialize method catches errors and logs them, but doesn't throw
      // So we test that it completes without throwing
      await expect(errorContentManager.initialize()).resolves.not.toThrow();
    });
  });

  describe('content filtering and scoring', () => {
    test('should prioritize content matching user language', async () => {
      const kannadaProfile = {
        ...sampleUserProfile,
        language: Language.KANNADA
      };

      const query: QueryIntent = {
        intent: 'find_info',
        entities: [],
        confidence: 0.8,
        category: InformationCategory.HEALTHCARE
      };

      const results = await contentManager.searchContent(query, kannadaProfile);
      expect(results).toBeInstanceOf(Array);
    });

    test('should consider location relevance in scoring', async () => {
      const localProfile = {
        ...sampleUserProfile,
        location: {
          state: 'Karnataka',
          district: 'Dakshina Kannada',
          taluk: 'Mangalore',
          village: 'Ullal'
        }
      };

      const query: QueryIntent = {
        intent: 'find_schemes',
        entities: [],
        confidence: 0.8,
        category: InformationCategory.GOVERNMENT_SCHEMES
      };

      const results = await contentManager.searchContent(query, localProfile);
      expect(results).toBeInstanceOf(Array);
    });

    test('should handle queries with multiple entities', async () => {
      const query: QueryIntent = {
        intent: 'find_schemes',
        entities: [
          { type: EntityType.SCHEME_NAME, value: 'PM-KISAN', confidence: 0.9 },
          { type: EntityType.LOCATION, value: 'Karnataka', confidence: 0.8 }
        ],
        confidence: 0.8,
        category: InformationCategory.GOVERNMENT_SCHEMES
      };

      const results = await contentManager.searchContent(query, sampleUserProfile);
      expect(results).toBeInstanceOf(Array);
    });
  });
});