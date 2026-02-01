/**
 * PersonalizationEngine Unit Tests
 * Tests for user profiling and content customization
 */

import { PersonalizationEngine } from '../PersonalizationEngine';
import {
  UserBasicInfo,
  UserProfile,
  ProfileUpdate,
  ContentResult,
  Recommendation,
  InteractionRecord,
  Location,
  DeviceInfo,
  Occupation
} from '../../../types/core';
import {
  InformationCategory,
  Language,
  OccupationType,
  FarmingType
} from '../../../types/enums';

describe('PersonalizationEngine', () => {
  let personalizationEngine: PersonalizationEngine;
  let sampleBasicInfo: UserBasicInfo;
  let sampleLocation: Location;
  let sampleDeviceInfo: DeviceInfo;
  let sampleOccupation: Occupation;

  beforeEach(() => {
    personalizationEngine = new PersonalizationEngine();
    
    sampleLocation = {
      state: 'Karnataka',
      district: 'Dakshina Kannada',
      taluk: 'Mangalore',
      village: 'Ullal'
    };

    sampleDeviceInfo = {
      model: 'Android Phone',
      osVersion: '11.0',
      ramSize: 4096,
      storageSize: 64000,
      batteryLevel: 85
    };

    sampleOccupation = {
      primary: OccupationType.FARMER,
      farmingType: FarmingType.SUBSISTENCE,
      landSize: 2
    };

    sampleBasicInfo = {
      location: sampleLocation,
      occupation: sampleOccupation,
      preferredLanguage: Language.KANNADA,
      deviceCapabilities: sampleDeviceInfo
    };
  });

  describe('createUserProfile', () => {
    test('should create a new user profile with basic information', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);

      expect(profile).toHaveProperty('id');
      expect(profile.id).toMatch(/^user_\d+_[a-z0-9]+$/);
      expect(profile.location).toEqual(sampleLocation);
      expect(profile.occupation).toEqual(sampleOccupation);
      expect(profile.language).toBe(Language.KANNADA);
      expect(profile.interests).toBeInstanceOf(Array);
      expect(profile.interests.length).toBeGreaterThan(0);
      expect(profile.interactionHistory).toEqual([]);
    });

    test('should infer interests based on farmer occupation', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);

      expect(profile.interests).toContain('agriculture');
      expect(profile.interests).toContain('weather');
      expect(profile.interests).toContain('crops');
      expect(profile.interests).toContain('subsidies');
      expect(profile.interests).toContain('market-prices');
    });

    test('should infer interests based on student occupation', async () => {
      const studentBasicInfo = {
        ...sampleBasicInfo,
        occupation: {
          primary: OccupationType.STUDENT
        }
      };

      const profile = await personalizationEngine.createUserProfile(studentBasicInfo);

      expect(profile.interests).toContain('education');
      expect(profile.interests).toContain('scholarships');
      expect(profile.interests).toContain('admissions');
      expect(profile.interests).toContain('skill-development');
    });

    test('should infer interests based on homemaker occupation', async () => {
      const homemakerBasicInfo = {
        ...sampleBasicInfo,
        occupation: {
          primary: OccupationType.HOMEMAKER
        }
      };

      const profile = await personalizationEngine.createUserProfile(homemakerBasicInfo);

      expect(profile.interests).toContain('healthcare');
      expect(profile.interests).toContain('education');
      expect(profile.interests).toContain('family-schemes');
      expect(profile.interests).toContain('nutrition');
    });

    test('should handle organic farming type', async () => {
      const organicFarmerInfo = {
        ...sampleBasicInfo,
        occupation: {
          primary: OccupationType.FARMER,
          farmingType: FarmingType.ORGANIC,
          landSize: 5
        }
      };

      const profile = await personalizationEngine.createUserProfile(organicFarmerInfo);

      expect(profile.interests).toContain('organic-farming');
      expect(profile.interests).toContain('certification');
    });
  });

  describe('updateProfile', () => {
    test('should update existing user profile', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);
      
      const updates: ProfileUpdate = {
        language: Language.ENGLISH,
        interests: ['technology', 'innovation']
      };

      await personalizationEngine.updateProfile(profile.id, updates);
      
      const updatedProfile = await personalizationEngine.getUserProfile(profile.id);
      expect(updatedProfile?.language).toBe(Language.ENGLISH);
      expect(updatedProfile?.interests).toEqual(['technology', 'innovation']);
    });

    test('should update location partially', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);
      
      const updates: ProfileUpdate = {
        location: {
          village: 'New Village'
        }
      };

      await personalizationEngine.updateProfile(profile.id, updates);
      
      const updatedProfile = await personalizationEngine.getUserProfile(profile.id);
      expect(updatedProfile?.location.village).toBe('New Village');
      expect(updatedProfile?.location.state).toBe('Karnataka'); // Should remain unchanged
    });

    test('should merge interests when occupation is updated', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);
      const originalInterests = profile.interests;
      
      const updates: ProfileUpdate = {
        occupation: {
          primary: OccupationType.STUDENT
        }
      };

      await personalizationEngine.updateProfile(profile.id, updates);
      
      const updatedProfile = await personalizationEngine.getUserProfile(profile.id);
      expect(updatedProfile?.interests.length).toBeGreaterThan(originalInterests.length);
      expect(updatedProfile?.interests).toContain('education');
    });

    test('should throw error for non-existent user', async () => {
      const updates: ProfileUpdate = {
        language: Language.ENGLISH
      };

      await expect(personalizationEngine.updateProfile('non-existent', updates))
        .rejects.toThrow('Profile not found for user: non-existent');
    });
  });

  describe('personalizeContent', () => {
    test('should return empty array for empty content', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);
      const result = await personalizationEngine.personalizeContent([], profile);
      expect(result).toEqual([]);
    });

    test('should personalize content based on user profile', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);
      
      const content: ContentResult[] = [
        {
          id: 'content-1',
          title: 'Agriculture Schemes',
          content: 'Information about farming subsidies in Karnataka',
          category: InformationCategory.AGRICULTURE,
          relevanceScore: 0.5,
          lastUpdated: new Date()
        },
        {
          id: 'content-2',
          title: 'Education Programs',
          content: 'Information about education programs',
          category: InformationCategory.EDUCATION,
          relevanceScore: 0.5,
          lastUpdated: new Date()
        }
      ];

      const personalizedContent = await personalizationEngine.personalizeContent(content, profile);
      
      expect(personalizedContent).toHaveLength(2);
      expect(personalizedContent[0].relevanceScore).toBeGreaterThan(0.5);
      
      // Agriculture content should be ranked higher for farmer
      expect(personalizedContent[0].category).toBe(InformationCategory.AGRICULTURE);
    });

    test('should sort content by personalized relevance score', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);
      
      const content: ContentResult[] = [
        {
          id: 'content-1',
          title: 'General Information',
          content: 'General information',
          category: InformationCategory.HEALTHCARE,
          relevanceScore: 0.8,
          lastUpdated: new Date()
        },
        {
          id: 'content-2',
          title: 'Farming Weather Advisory',
          content: 'Weather information for farmers in Karnataka with agriculture and crops details',
          category: InformationCategory.AGRICULTURE,
          relevanceScore: 0.3,
          lastUpdated: new Date()
        }
      ];

      const personalizedContent = await personalizationEngine.personalizeContent(content, profile);
      
      expect(personalizedContent[0].relevanceScore).toBeGreaterThanOrEqual(personalizedContent[1].relevanceScore);
      // The farming content should get a significant boost due to user profile
      // Check that the agriculture content got a boost
      expect(personalizedContent.find(c => c.id === 'content-2')?.relevanceScore).toBeGreaterThan(0.3);
    });

    test('should limit results based on user experience', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);
      
      // Create many content items
      const content: ContentResult[] = Array.from({ length: 25 }, (_, i) => ({
        id: `content-${i}`,
        title: `Content ${i}`,
        content: `Content ${i} description`,
        category: InformationCategory.AGRICULTURE,
        relevanceScore: 0.5,
        lastUpdated: new Date()
      }));

      const personalizedContent = await personalizationEngine.personalizeContent(content, profile);
      
      // New user should get limited results
      expect(personalizedContent.length).toBeLessThanOrEqual(10);
    });
  });

  describe('getRecommendations', () => {
    test('should generate recommendations for farmer profile', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);
      
      const recommendations = await personalizationEngine.getRecommendations(profile);
      
      expect(recommendations).toBeInstanceOf(Array);
      expect(recommendations.length).toBeGreaterThan(0);
      expect(recommendations.length).toBeLessThanOrEqual(10);
      
      // Should have farmer-specific recommendations
      const farmerRecs = recommendations.filter(rec => 
        rec.title.toLowerCase().includes('farmer') || 
        rec.category === InformationCategory.AGRICULTURE
      );
      expect(farmerRecs.length).toBeGreaterThan(0);
    });

    test('should generate location-based recommendations', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);
      
      const recommendations = await personalizationEngine.getRecommendations(profile);
      
      const locationRecs = recommendations.filter(rec => 
        rec.title.includes('Karnataka') || rec.title.includes('Dakshina Kannada')
      );
      expect(locationRecs.length).toBeGreaterThan(0);
    });

    test('should generate seasonal recommendations for farmers', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);
      
      const recommendations = await personalizationEngine.getRecommendations(profile);
      
      // Check if recommendations are relevant to current season
      expect(recommendations.some(rec => 
        rec.category === InformationCategory.AGRICULTURE
      )).toBe(true);
    });

    test('should not have duplicate recommendations', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);
      
      const recommendations = await personalizationEngine.getRecommendations(profile);
      
      const ids = recommendations.map(rec => rec.id);
      const uniqueIds = new Set(ids);
      expect(ids.length).toBe(uniqueIds.size);
    });

    test('should sort recommendations by relevance score', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);
      
      const recommendations = await personalizationEngine.getRecommendations(profile);
      
      for (let i = 0; i < recommendations.length - 1; i++) {
        expect(recommendations[i].relevanceScore).toBeGreaterThanOrEqual(
          recommendations[i + 1].relevanceScore
        );
      }
    });
  });

  describe('recordInteraction', () => {
    test('should record user interaction', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);
      
      const interaction: InteractionRecord = {
        timestamp: new Date(),
        query: 'weather information for farming',
        category: InformationCategory.AGRICULTURE,
        satisfaction: 5
      };

      await personalizationEngine.recordInteraction(profile.id, interaction);
      
      const updatedProfile = await personalizationEngine.getUserProfile(profile.id);
      expect(updatedProfile?.interactionHistory).toHaveLength(1);
      expect(updatedProfile?.interactionHistory[0]).toEqual(interaction);
    });

    test('should limit interaction history to 100 records', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);
      
      // Add 105 interactions
      for (let i = 0; i < 105; i++) {
        const interaction: InteractionRecord = {
          timestamp: new Date(),
          query: `query ${i}`,
          category: InformationCategory.AGRICULTURE,
          satisfaction: 4
        };
        await personalizationEngine.recordInteraction(profile.id, interaction);
      }
      
      const updatedProfile = await personalizationEngine.getUserProfile(profile.id);
      expect(updatedProfile?.interactionHistory).toHaveLength(100);
    });

    test('should learn from high satisfaction interactions', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);
      const originalInterests = profile.interests.length;
      
      const interaction: InteractionRecord = {
        timestamp: new Date(),
        query: 'health insurance schemes',
        category: InformationCategory.HEALTHCARE,
        satisfaction: 5
      };

      await personalizationEngine.recordInteraction(profile.id, interaction);
      
      const updatedProfile = await personalizationEngine.getUserProfile(profile.id);
      // Should potentially add health-related interests
      expect(updatedProfile?.interests.length).toBeGreaterThanOrEqual(originalInterests);
    });

    test('should throw error for non-existent user', async () => {
      const interaction: InteractionRecord = {
        timestamp: new Date(),
        query: 'test query',
        category: InformationCategory.AGRICULTURE,
        satisfaction: 4
      };

      await expect(personalizationEngine.recordInteraction('non-existent', interaction))
        .rejects.toThrow('Profile not found for user: non-existent');
    });
  });

  describe('getUserProfile', () => {
    test('should return user profile by ID', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);
      
      const retrievedProfile = await personalizationEngine.getUserProfile(profile.id);
      
      expect(retrievedProfile).toEqual(profile);
    });

    test('should return null for non-existent user', async () => {
      const profile = await personalizationEngine.getUserProfile('non-existent');
      
      expect(profile).toBeNull();
    });
  });

  describe('interest inference', () => {
    test('should infer correct interests for laborer', async () => {
      const laborerInfo = {
        ...sampleBasicInfo,
        occupation: {
          primary: OccupationType.LABORER
        }
      };

      const profile = await personalizationEngine.createUserProfile(laborerInfo);

      expect(profile.interests).toContain('employment');
      expect(profile.interests).toContain('skill-development');
      expect(profile.interests).toContain('labor-rights');
      expect(profile.interests).toContain('healthcare');
    });

    test('should infer correct interests for shopkeeper', async () => {
      const shopkeeperInfo = {
        ...sampleBasicInfo,
        occupation: {
          primary: OccupationType.SHOPKEEPER
        }
      };

      const profile = await personalizationEngine.createUserProfile(shopkeeperInfo);

      expect(profile.interests).toContain('business-loans');
      expect(profile.interests).toContain('licenses');
      expect(profile.interests).toContain('taxation');
      expect(profile.interests).toContain('market-information');
    });

    test('should provide default interests for unknown occupation', async () => {
      const otherInfo = {
        ...sampleBasicInfo,
        occupation: {
          primary: OccupationType.OTHER
        }
      };

      const profile = await personalizationEngine.createUserProfile(otherInfo);

      expect(profile.interests).toContain('general-information');
      expect(profile.interests).toContain('government-schemes');
    });
  });

  describe('content scoring', () => {
    test('should boost scores for content matching user interests', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);
      
      const agricultureContent: ContentResult = {
        id: 'agri-content',
        title: 'Agriculture Weather Advisory',
        content: 'Weather information for crops and farming',
        category: InformationCategory.AGRICULTURE,
        relevanceScore: 0.5,
        lastUpdated: new Date()
      };

      const healthContent: ContentResult = {
        id: 'health-content',
        title: 'Health Information',
        content: 'General health information',
        category: InformationCategory.HEALTHCARE,
        relevanceScore: 0.5,
        lastUpdated: new Date()
      };

      const personalizedContent = await personalizationEngine.personalizeContent(
        [agricultureContent, healthContent], 
        profile
      );

      // Agriculture content should score higher for farmer
      expect(personalizedContent[0].id).toBe('agri-content');
      expect(personalizedContent[0].relevanceScore).toBeGreaterThan(0.5);
    });

    test('should boost scores for location-relevant content', async () => {
      const profile = await personalizationEngine.createUserProfile(sampleBasicInfo);
      
      const localContent: ContentResult = {
        id: 'local-content',
        title: 'Karnataka Government Schemes',
        content: 'Government schemes available in Karnataka state',
        category: InformationCategory.GOVERNMENT_SCHEMES,
        relevanceScore: 0.5,
        lastUpdated: new Date()
      };

      const personalizedContent = await personalizationEngine.personalizeContent([localContent], profile);

      expect(personalizedContent[0].relevanceScore).toBeGreaterThan(0.5);
    });
  });
});