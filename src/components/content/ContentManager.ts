/**
 * Content Manager Implementation
 * Handles civic information storage, retrieval, and management
 */

import { ContentManager as IContentManager } from '../../interfaces/content';
import { OfflineStorage } from '../../interfaces/storage';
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
} from '../../types/core';
import {
  InformationCategory,
  Language,
  SeverityLevel,
  EducationType,
  Season,
  HealthInfoType
} from '../../types/enums';

export class ContentManager implements IContentManager {
  private storage: OfflineStorage;
  private contentCache: Map<string, ContentItem[]> = new Map();
  private isInitialized: boolean = false;

  constructor(storage: OfflineStorage) {
    this.storage = storage;
  }

  /**
   * Initialize the content manager with sample data
   */
  async initialize(loadSampleData: boolean = true): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Load sample content for demonstration only if requested
      if (loadSampleData) {
        await this.loadSampleContent();
      }
      this.isInitialized = true;
    } catch (error) {
      throw new Error(`Failed to initialize content manager: ${error}`);
    }
  }

  /**
   * Search content based on query intent and user profile
   */
  async searchContent(query: QueryIntent, userProfile: UserProfile): Promise<ContentResult[]> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      // Get content from cache or storage
      const categoryContent = await this.getContentByCategory(query.category);
      
      // Filter content based on query and user profile
      const filteredContent = this.filterContentByQuery(categoryContent, query, userProfile);
      
      // Calculate relevance scores
      const scoredContent = this.calculateRelevanceScores(filteredContent, query, userProfile);
      
      // Convert to ContentResult format
      const results = scoredContent.map(item => this.convertToContentResult(item, query));
      
      // Sort by relevance score (highest first)
      return results.sort((a, b) => b.relevanceScore - a.relevanceScore);
    } catch (error) {
      console.warn('Content search failed:', error);
      return [];
    }
  }

  /**
   * Get government schemes by location
   */
  async getSchemesByLocation(location: Location): Promise<GovernmentScheme[]> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const schemeContent = await this.getContentByCategory(InformationCategory.GOVERNMENT_SCHEMES);
      
      return schemeContent
        .filter(item => this.isSchemeApplicableToLocation(item, location))
        .map(item => this.convertToGovernmentScheme(item));
    } catch (error) {
      console.warn('Failed to get schemes by location:', error);
      return [];
    }
  }

  /**
   * Get healthcare information based on query
   */
  async getHealthcareInfo(query: HealthQuery): Promise<HealthcareInfo> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const healthContent = await this.getContentByCategory(InformationCategory.HEALTHCARE);
      
      // Find most relevant healthcare information
      const relevantContent = this.findRelevantHealthContent(healthContent, query);
      
      if (relevantContent) {
        return this.convertToHealthcareInfo(relevantContent, query);
      }
      
      // Return default healthcare info if no specific match
      return this.getDefaultHealthcareInfo(query);
    } catch (error) {
      console.warn('Failed to get healthcare info:', error);
      return this.getDefaultHealthcareInfo(query);
    }
  }

  /**
   * Get education information based on query
   */
  async getEducationInfo(query: EducationQuery): Promise<EducationInfo> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const educationContent = await this.getContentByCategory(InformationCategory.EDUCATION);
      
      // Find most relevant education information
      const relevantContent = this.findRelevantEducationContent(educationContent, query);
      
      if (relevantContent) {
        return this.convertToEducationInfo(relevantContent, query);
      }
      
      // Return default education info if no specific match
      return this.getDefaultEducationInfo(query);
    } catch (error) {
      console.warn('Failed to get education info:', error);
      return this.getDefaultEducationInfo(query);
    }
  }

  /**
   * Get agriculture information based on query
   */
  async getAgricultureInfo(query: AgricultureQuery): Promise<AgricultureInfo> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const agricultureContent = await this.getContentByCategory(InformationCategory.AGRICULTURE);
      
      // Find most relevant agriculture information
      const relevantContent = this.findRelevantAgricultureContent(agricultureContent, query);
      
      if (relevantContent) {
        return this.convertToAgricultureInfo(relevantContent, query);
      }
      
      // Return default agriculture info if no specific match
      return this.getDefaultAgricultureInfo(query);
    } catch (error) {
      console.warn('Failed to get agriculture info:', error);
      return this.getDefaultAgricultureInfo(query);
    }
  }

  // Private helper methods

  private async getContentByCategory(category: InformationCategory): Promise<ContentItem[]> {
    // Check cache first
    const cacheKey = `category_${category}`;
    if (this.contentCache.has(cacheKey)) {
      return this.contentCache.get(cacheKey)!;
    }

    try {
      // Retrieve from storage
      const content = await this.storage.retrieveContent({
        category,
        limit: 100
      });

      // Cache the results
      this.contentCache.set(cacheKey, content);
      return content;
    } catch (error) {
      console.warn(`Failed to get content for category ${category}:`, error);
      return [];
    }
  }

  private filterContentByQuery(
    content: ContentItem[], 
    query: QueryIntent, 
    userProfile: UserProfile
  ): ContentItem[] {
    return content.filter(item => {
      // Filter by language
      if (item.language !== userProfile.language && item.language !== Language.ENGLISH) {
        return false;
      }

      // Filter by location relevance
      if (!this.isContentRelevantToLocation(item, userProfile.location)) {
        return false;
      }

      // Filter by query entities
      if (!this.matchesQueryEntities(item, query)) {
        return false;
      }

      return true;
    });
  }

  private calculateRelevanceScores(
    content: ContentItem[], 
    query: QueryIntent, 
    userProfile: UserProfile
  ): ContentItem[] {
    return content.map(item => {
      let score = 0.5; // Base score

      // Language match bonus
      if (item.language === userProfile.language) {
        score += 0.2;
      }

      // Location relevance bonus
      if (this.isContentRelevantToLocation(item, userProfile.location)) {
        score += 0.15;
      }

      // Query entity match bonus
      const entityMatchScore = this.calculateEntityMatchScore(item, query);
      score += entityMatchScore * 0.25;

      // Occupation relevance bonus
      if (this.isContentRelevantToOccupation(item, userProfile.occupation)) {
        score += 0.1;
      }

      // Content freshness bonus
      const freshnessScore = this.calculateFreshnessScore(item);
      score += freshnessScore * 0.1;

      // Ensure score is between 0 and 1
      return {
        ...item,
        metadata: {
          ...item.metadata,
          relevanceScore: Math.max(0, Math.min(1, score))
        }
      };
    });
  }

  private convertToContentResult(item: ContentItem, query: QueryIntent): ContentResult {
    return {
      id: item.id,
      title: this.extractTitle(item),
      content: this.formatContent(item),
      category: item.category,
      relevanceScore: (item.metadata as any).relevanceScore || 0.5,
      lastUpdated: item.lastUpdated
    };
  }

  private isSchemeApplicableToLocation(item: ContentItem, location: Location): boolean {
    // Check if scheme is applicable to the user's location
    const content = item.content as any;
    
    if (content.applicableRegions) {
      return content.applicableRegions.some((region: Location) => 
        region.state === location.state || 
        region.district === location.district
      );
    }

    // Default to applicable if no location restrictions
    return true;
  }

  private convertToGovernmentScheme(item: ContentItem): GovernmentScheme {
    const content = item.content as any;
    
    return {
      id: item.id,
      name: content.name || 'Government Scheme',
      description: content.description || 'Government assistance program',
      eligibilityCriteria: content.eligibilityCriteria || {},
      applicationProcess: content.applicationProcess || [],
      requiredDocuments: content.requiredDocuments || [],
      deadlines: content.deadlines || [],
      benefitAmount: content.benefitAmount,
      applicableRegions: content.applicableRegions || []
    };
  }

  private findRelevantHealthContent(content: ContentItem[], query: HealthQuery): ContentItem | null {
    // Find content that matches the health query
    return content.find(item => {
      const itemContent = item.content as any;
      
      // Match by symptoms
      if (query.symptoms && itemContent.symptoms) {
        const hasMatchingSymptom = query.symptoms.some(symptom =>
          itemContent.symptoms.some((itemSymptom: string) =>
            itemSymptom.toLowerCase().includes(symptom.toLowerCase())
          )
        );
        if (hasMatchingSymptom) return true;
      }

      // Match by facility type
      if (query.facilityType && itemContent.type) {
        if (itemContent.type.toLowerCase().includes(query.facilityType.toLowerCase())) {
          return true;
        }
      }

      // Match by urgency level
      if (query.urgency && itemContent.severity) {
        if (itemContent.severity === query.urgency) {
          return true;
        }
      }

      return false;
    }) || null;
  }

  private convertToHealthcareInfo(item: ContentItem, query: HealthQuery): HealthcareInfo {
    const content = item.content as any;
    
    return {
      id: item.id,
      type: content.type || HealthInfoType.GENERAL,
      content: content.description || content.content || 'Healthcare information',
      severity: query.urgency,
      applicableAge: content.applicableAge || { min: 0, max: 100 },
      relatedFacilities: content.relatedFacilities || [],
      emergencyContacts: content.emergencyContacts || []
    };
  }

  private getDefaultHealthcareInfo(query: HealthQuery): HealthcareInfo {
    return {
      id: 'default-health',
      type: HealthInfoType.GENERAL,
      content: 'For medical concerns, please consult with a qualified healthcare professional. This information is for general guidance only.',
      severity: query.urgency,
      applicableAge: { min: 0, max: 100 },
      relatedFacilities: [],
      emergencyContacts: [
        {
          name: 'Emergency Services',
          phone: '108',
          address: 'Emergency medical services'
        }
      ]
    };
  }

  private findRelevantEducationContent(content: ContentItem[], query: EducationQuery): ContentItem | null {
    return content.find(item => {
      const itemContent = item.content as any;
      
      // Match by education level
      if (itemContent.level === query.level) {
        return true;
      }

      // Match by location
      if (query.location && itemContent.location) {
        if (itemContent.location.district === query.location.district) {
          return true;
        }
      }

      // Match by interests
      if (query.interests && itemContent.subjects) {
        const hasMatchingInterest = query.interests.some(interest =>
          itemContent.subjects.some((subject: string) =>
            subject.toLowerCase().includes(interest.toLowerCase())
          )
        );
        if (hasMatchingInterest) return true;
      }

      return false;
    }) || null;
  }

  private convertToEducationInfo(item: ContentItem, query: EducationQuery): EducationInfo {
    const content = item.content as any;
    
    return {
      id: item.id,
      type: query.level,
      institutionName: content.institutionName || 'Educational Institution',
      location: content.location || { state: '', district: '', taluk: '', village: '' },
      admissionProcess: content.admissionProcess || [],
      scholarships: content.scholarships || [],
      contactInfo: content.contactInfo || { name: '', phone: '', address: '' }
    };
  }

  private getDefaultEducationInfo(query: EducationQuery): EducationInfo {
    return {
      id: 'default-education',
      type: query.level,
      institutionName: 'Local Educational Institution',
      location: query.location || { state: '', district: '', taluk: '', village: '' },
      admissionProcess: [
        {
          stepNumber: 1,
          description: 'Contact local education office for admission information',
          requiredDocuments: [],
          estimatedTime: '1-2 weeks'
        }
      ],
      scholarships: [],
      contactInfo: {
        name: 'Education Department',
        phone: 'Contact local office',
        address: 'Local education department'
      }
    };
  }

  private findRelevantAgricultureContent(content: ContentItem[], query: AgricultureQuery): ContentItem | null {
    return content.find(item => {
      const itemContent = item.content as any;
      
      // Match by crop type
      if (query.cropType && itemContent.cropType) {
        if (itemContent.cropType.toLowerCase() === query.cropType.toLowerCase()) {
          return true;
        }
      }

      // Match by season
      if (query.season && itemContent.season) {
        if (itemContent.season === query.season) {
          return true;
        }
      }

      // Match by query type
      if (itemContent.queryTypes && itemContent.queryTypes.includes(query.queryType)) {
        return true;
      }

      return false;
    }) || null;
  }

  private convertToAgricultureInfo(item: ContentItem, query: AgricultureQuery): AgricultureInfo {
    const content = item.content as any;
    
    return {
      id: item.id,
      cropType: query.cropType || content.cropType || 'General',
      season: query.season || content.season || Season.YEAR_ROUND,
      cultivationSteps: content.cultivationSteps || [],
      pestManagement: content.pestManagement || [],
      marketPrices: content.marketPrices || [],
      weatherAdvisory: content.weatherAdvisory || {
        temperature: { min: 20, max: 30 },
        humidity: 60,
        rainfall: 0,
        advisory: 'Check local weather conditions',
        date: new Date()
      }
    };
  }

  private getDefaultAgricultureInfo(query: AgricultureQuery): AgricultureInfo {
    return {
      id: 'default-agriculture',
      cropType: query.cropType || 'General',
      season: query.season || Season.YEAR_ROUND,
      cultivationSteps: [
        {
          phase: 'Preparation',
          description: 'Prepare the land for cultivation',
          timing: 'Before planting season',
          resources: ['Seeds', 'Fertilizer', 'Water']
        }
      ],
      pestManagement: [],
      marketPrices: [],
      weatherAdvisory: {
        temperature: { min: 20, max: 30 },
        humidity: 60,
        rainfall: 0,
        advisory: 'Consult local agricultural extension office for specific guidance',
        date: new Date()
      }
    };
  }

  private async loadSampleContent(): Promise<void> {
    // Load sample content for each category
    const sampleContent: ContentItem[] = [
      // Government Schemes
      {
        id: 'scheme-pm-kisan',
        category: InformationCategory.GOVERNMENT_SCHEMES,
        language: Language.ENGLISH,
        content: {
          name: 'PM-KISAN Scheme',
          description: 'Direct income support to farmers',
          eligibilityCriteria: {
            occupation: ['farmer'],
            landSize: { max: 2 }
          },
          benefitAmount: 6000,
          applicableRegions: [
            { state: 'Karnataka', district: '', taluk: '', village: '' }
          ]
        },
        metadata: {
          author: 'Government of India',
          source: 'pmkisan.gov.in',
          reliability: 0.95,
          lastVerified: new Date(),
          tags: ['agriculture', 'subsidy', 'farmer']
        },
        version: 1,
        lastUpdated: new Date()
      },
      // Healthcare
      {
        id: 'health-ayushman-bharat',
        category: InformationCategory.HEALTHCARE,
        language: Language.ENGLISH,
        content: {
          name: 'Ayushman Bharat',
          description: 'Health insurance scheme for families',
          type: HealthInfoType.SCHEME,
          severity: SeverityLevel.MEDIUM,
          applicableAge: { min: 0, max: 100 },
          emergencyContacts: [
            { name: 'Ayushman Bharat Helpline', phone: '14555', address: 'National helpline' }
          ]
        },
        metadata: {
          author: 'Ministry of Health',
          source: 'pmjay.gov.in',
          reliability: 0.95,
          lastVerified: new Date(),
          tags: ['health', 'insurance', 'scheme']
        },
        version: 1,
        lastUpdated: new Date()
      },
      // Education
      {
        id: 'edu-scholarship-sc-st',
        category: InformationCategory.EDUCATION,
        language: Language.ENGLISH,
        content: {
          institutionName: 'Karnataka Education Department',
          level: EducationType.HIGHER,
          scholarships: [
            {
              id: 'sc-st-scholarship',
              name: 'SC/ST Scholarship',
              amount: 50000,
              eligibility: {},
              applicationDeadline: new Date('2024-12-31')
            }
          ],
          location: { state: 'Karnataka', district: '', taluk: '', village: '' }
        },
        metadata: {
          author: 'Karnataka Education Dept',
          source: 'karedu.gov.in',
          reliability: 0.9,
          lastVerified: new Date(),
          tags: ['education', 'scholarship', 'sc-st']
        },
        version: 1,
        lastUpdated: new Date()
      },
      // Agriculture
      {
        id: 'agri-rice-cultivation',
        category: InformationCategory.AGRICULTURE,
        language: Language.ENGLISH,
        content: {
          cropType: 'rice',
          season: Season.KHARIF,
          cultivationSteps: [
            {
              phase: 'Land Preparation',
              description: 'Prepare paddy fields with proper leveling',
              timing: 'June-July',
              resources: ['Tractor', 'Water', 'Seeds']
            }
          ],
          queryTypes: ['cultivation', 'weather']
        },
        metadata: {
          author: 'Agricultural Extension Office',
          source: 'agri.kar.gov.in',
          reliability: 0.85,
          lastVerified: new Date(),
          tags: ['rice', 'cultivation', 'kharif']
        },
        version: 1,
        lastUpdated: new Date()
      }
    ];

    try {
      await this.storage.storeContent(sampleContent);
    } catch (error) {
      console.warn('Failed to load sample content:', error);
    }
  }

  private isContentRelevantToLocation(item: ContentItem, location: Location): boolean {
    const content = item.content as any;
    
    // If no location restrictions, consider it relevant
    if (!content.applicableRegions && !content.location) {
      return true;
    }

    // Check applicable regions
    if (content.applicableRegions) {
      return content.applicableRegions.some((region: Location) =>
        region.state === location.state ||
        region.district === location.district
      );
    }

    // Check content location
    if (content.location) {
      return content.location.state === location.state ||
             content.location.district === location.district;
    }

    return true;
  }

  private matchesQueryEntities(item: ContentItem, query: QueryIntent): boolean {
    if (query.entities.length === 0) return true;

    const itemText = JSON.stringify(item.content).toLowerCase();
    
    return query.entities.some(entity => 
      itemText.includes(entity.value.toLowerCase())
    );
  }

  private calculateEntityMatchScore(item: ContentItem, query: QueryIntent): number {
    if (query.entities.length === 0) return 0.5;

    const itemText = JSON.stringify(item.content).toLowerCase();
    const matchingEntities = query.entities.filter(entity =>
      itemText.includes(entity.value.toLowerCase())
    );

    return matchingEntities.length / query.entities.length;
  }

  private isContentRelevantToOccupation(item: ContentItem, occupation: any): boolean {
    const content = item.content as any;
    
    if (content.eligibilityCriteria && content.eligibilityCriteria.occupation) {
      return content.eligibilityCriteria.occupation.includes(occupation.primary);
    }

    return true; // Default to relevant if no occupation restrictions
  }

  private calculateFreshnessScore(item: ContentItem): number {
    const now = new Date();
    const lastUpdated = new Date(item.lastUpdated);
    const daysSinceUpdate = (now.getTime() - lastUpdated.getTime()) / (1000 * 60 * 60 * 24);

    // Fresh content (< 30 days) gets full score
    if (daysSinceUpdate < 30) return 1.0;
    
    // Moderate freshness (30-90 days) gets reduced score
    if (daysSinceUpdate < 90) return 0.7;
    
    // Old content (90+ days) gets low score
    return 0.3;
  }

  private extractTitle(item: ContentItem): string {
    const content = item.content as any;
    return content.name || content.title || `${item.category} Information`;
  }

  private formatContent(item: ContentItem): string {
    const content = item.content as any;
    
    if (content.description) {
      return content.description;
    }
    
    if (typeof content === 'string') {
      return content;
    }
    
    // Format structured content
    let formatted = '';
    if (content.name) formatted += `${content.name}\n\n`;
    if (content.description) formatted += content.description;
    
    return formatted || 'Information available';
  }
}