/**
 * Personalization Engine Implementation
 * Handles user profiling and content customization
 */

import { PersonalizationEngine as IPersonalizationEngine } from '../../interfaces/personalization';
import {
  UserBasicInfo,
  UserProfile,
  ProfileUpdate,
  ContentResult,
  Recommendation,
  InteractionRecord,
  Location,
  Occupation
} from '../../types/core';
import {
  InformationCategory,
  Language,
  OccupationType,
  FarmingType
} from '../../types/enums';

export class PersonalizationEngine implements IPersonalizationEngine {
  private profiles: Map<string, UserProfile> = new Map();
  private interactionHistory: Map<string, InteractionRecord[]> = new Map();

  /**
   * Create a new user profile from basic information
   */
  async createUserProfile(basicInfo: UserBasicInfo): Promise<UserProfile> {
    const userId = this.generateUserId();
    
    const profile: UserProfile = {
      id: userId,
      location: basicInfo.location,
      occupation: basicInfo.occupation,
      language: basicInfo.preferredLanguage,
      interests: this.inferInterestsFromOccupation(basicInfo.occupation),
      interactionHistory: []
    };

    // Store the profile
    this.profiles.set(userId, profile);
    this.interactionHistory.set(userId, []);

    return profile;
  }

  /**
   * Update an existing user profile
   */
  async updateProfile(userId: string, updates: ProfileUpdate): Promise<void> {
    const existingProfile = this.profiles.get(userId);
    if (!existingProfile) {
      throw new Error(`Profile not found for user: ${userId}`);
    }

    // Apply updates
    const updatedProfile: UserProfile = {
      ...existingProfile,
      location: updates.location ? { ...existingProfile.location, ...updates.location } : existingProfile.location,
      occupation: updates.occupation ? { ...existingProfile.occupation, ...updates.occupation } : existingProfile.occupation,
      language: updates.language || existingProfile.language,
      interests: updates.interests || existingProfile.interests
    };

    // Update interests based on new occupation if changed
    if (updates.occupation) {
      updatedProfile.interests = this.mergeInterests(
        updatedProfile.interests,
        this.inferInterestsFromOccupation(updatedProfile.occupation)
      );
    }

    this.profiles.set(userId, updatedProfile);
  }

  /**
   * Personalize content based on user profile
   */
  async personalizeContent(content: ContentResult[], profile: UserProfile): Promise<ContentResult[]> {
    if (content.length === 0) {
      return content;
    }

    // Apply personalization scoring
    const personalizedContent = content.map(item => ({
      ...item,
      relevanceScore: this.calculatePersonalizedScore(item, profile)
    }));

    // Sort by personalized relevance score
    personalizedContent.sort((a, b) => b.relevanceScore - a.relevanceScore);

    // Apply content filtering based on profile
    const filteredContent = this.filterContentByProfile(personalizedContent, profile);

    // Limit results based on user preferences and context
    const maxResults = this.getMaxResultsForProfile(profile);
    return filteredContent.slice(0, maxResults);
  }

  /**
   * Get personalized recommendations for a user
   */
  async getRecommendations(profile: UserProfile): Promise<Recommendation[]> {
    const recommendations: Recommendation[] = [];

    // Location-based recommendations
    recommendations.push(...this.getLocationBasedRecommendations(profile));

    // Occupation-based recommendations
    recommendations.push(...this.getOccupationBasedRecommendations(profile));

    // Interest-based recommendations
    recommendations.push(...this.getInterestBasedRecommendations(profile));

    // Interaction history-based recommendations
    recommendations.push(...this.getHistoryBasedRecommendations(profile));

    // Seasonal recommendations
    recommendations.push(...this.getSeasonalRecommendations(profile));

    // Sort by relevance score and remove duplicates
    const uniqueRecommendations = this.deduplicateRecommendations(recommendations);
    uniqueRecommendations.sort((a, b) => b.relevanceScore - a.relevanceScore);

    // Return top recommendations
    return uniqueRecommendations.slice(0, 10);
  }

  /**
   * Record user interaction for learning
   */
  async recordInteraction(userId: string, interaction: InteractionRecord): Promise<void> {
    const profile = this.profiles.get(userId);
    if (!profile) {
      throw new Error(`Profile not found for user: ${userId}`);
    }

    // Add to interaction history
    const history = this.interactionHistory.get(userId) || [];
    history.push(interaction);
    
    // Keep only recent interactions (last 100)
    if (history.length > 100) {
      history.splice(0, history.length - 100);
    }
    
    this.interactionHistory.set(userId, history);

    // Update profile interaction history
    profile.interactionHistory = [...history];
    this.profiles.set(userId, profile);

    // Learn from interaction to update interests
    await this.learnFromInteraction(userId, interaction);
  }

  /**
   * Get user profile by ID
   */
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    return this.profiles.get(userId) || null;
  }

  // Private helper methods

  private generateUserId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private inferInterestsFromOccupation(occupation: Occupation): string[] {
    const interests: string[] = [];

    switch (occupation.primary) {
      case OccupationType.FARMER:
        interests.push('agriculture', 'weather', 'crops', 'subsidies', 'market-prices');
        if (occupation.farmingType === FarmingType.ORGANIC) {
          interests.push('organic-farming', 'certification');
        }
        break;
      
      case OccupationType.STUDENT:
        interests.push('education', 'scholarships', 'admissions', 'skill-development');
        break;
      
      case OccupationType.HOMEMAKER:
        interests.push('healthcare', 'education', 'family-schemes', 'nutrition');
        break;
      
      case OccupationType.LABORER:
        interests.push('employment', 'skill-development', 'labor-rights', 'healthcare');
        break;
      
      case OccupationType.SHOPKEEPER:
        interests.push('business-loans', 'licenses', 'taxation', 'market-information');
        break;
      
      default:
        interests.push('general-information', 'government-schemes');
    }

    return interests;
  }

  private mergeInterests(existing: string[], inferred: string[]): string[] {
    const merged = new Set([...existing, ...inferred]);
    return Array.from(merged);
  }

  private calculatePersonalizedScore(item: ContentResult, profile: UserProfile): number {
    let score = item.relevanceScore || 0.5;

    // Interest matching bonus
    const interestMatch = this.calculateInterestMatch(item, profile.interests);
    score += interestMatch * 0.3;

    // Location relevance bonus
    const locationRelevance = this.calculateLocationRelevance(item, profile.location);
    score += locationRelevance * 0.2;

    // Occupation relevance bonus
    const occupationRelevance = this.calculateOccupationRelevance(item, profile.occupation);
    score += occupationRelevance * 0.25;

    // Interaction history bonus
    const historyBonus = this.calculateHistoryBonus(item, profile.interactionHistory);
    score += historyBonus * 0.15;

    // Recency bonus
    const recencyBonus = this.calculateRecencyBonus(item);
    score += recencyBonus * 0.1;

    return Math.max(0, Math.min(1, score));
  }

  private calculateInterestMatch(item: ContentResult, interests: string[]): number {
    if (interests.length === 0) return 0;

    const itemText = `${item.title} ${item.content}`.toLowerCase();
    const matchingInterests = interests.filter(interest =>
      itemText.includes(interest.toLowerCase().replace('-', ' '))
    );

    return matchingInterests.length / interests.length;
  }

  private calculateLocationRelevance(item: ContentResult, location: Location): number {
    // Simple location matching - in a real system, this would be more sophisticated
    const itemText = `${item.title} ${item.content}`.toLowerCase();
    
    let relevance = 0;
    if (location.state && itemText.includes(location.state.toLowerCase())) relevance += 0.4;
    if (location.district && itemText.includes(location.district.toLowerCase())) relevance += 0.3;
    if (location.taluk && itemText.includes(location.taluk.toLowerCase())) relevance += 0.2;
    if (location.village && itemText.includes(location.village.toLowerCase())) relevance += 0.1;

    return Math.min(1, relevance);
  }

  private calculateOccupationRelevance(item: ContentResult, occupation: Occupation): number {
    const itemText = `${item.title} ${item.content}`.toLowerCase();
    
    let relevance = 0;
    
    // Primary occupation match
    if (itemText.includes(occupation.primary.toLowerCase())) {
      relevance += 0.5;
    }

    // Secondary occupation match
    if (occupation.secondary && itemText.includes(occupation.secondary.toLowerCase())) {
      relevance += 0.3;
    }

    // Farming type specific match
    if (occupation.farmingType && itemText.includes(occupation.farmingType.toLowerCase())) {
      relevance += 0.2;
    }

    return Math.min(1, relevance);
  }

  private calculateHistoryBonus(item: ContentResult, history: InteractionRecord[]): number {
    if (history.length === 0) return 0;

    // Check if user has interacted with similar content
    const similarInteractions = history.filter(record =>
      record.category === item.category
    );

    if (similarInteractions.length === 0) return 0;

    // Calculate average satisfaction for this category
    const satisfactionScores = similarInteractions
      .filter(record => record.satisfaction !== undefined)
      .map(record => record.satisfaction!);

    if (satisfactionScores.length === 0) return 0;

    const avgSatisfaction = satisfactionScores.reduce((sum, score) => sum + score, 0) / satisfactionScores.length;
    
    // Normalize to 0-1 range (assuming satisfaction is 1-5 scale)
    return (avgSatisfaction - 1) / 4;
  }

  private calculateRecencyBonus(item: ContentResult): number {
    const now = new Date();
    const itemDate = new Date(item.lastUpdated);
    const daysDiff = (now.getTime() - itemDate.getTime()) / (1000 * 60 * 60 * 24);

    // Fresh content (< 7 days) gets bonus
    if (daysDiff < 7) return 0.2;
    if (daysDiff < 30) return 0.1;
    if (daysDiff < 90) return 0.05;
    
    return 0;
  }

  private filterContentByProfile(content: ContentResult[], profile: UserProfile): ContentResult[] {
    // Apply profile-based filtering
    return content.filter(item => {
      // Language filtering (already handled in ContentManager, but double-check)
      // Location-based filtering for region-specific content
      // Occupation-based filtering for relevant content
      return true; // For now, return all content after scoring
    });
  }

  private getMaxResultsForProfile(profile: UserProfile): number {
    // Adjust max results based on user profile
    // More experienced users might want more results
    const historyLength = profile.interactionHistory.length;
    
    if (historyLength > 50) return 20; // Experienced user
    if (historyLength > 20) return 15; // Regular user
    return 10; // New user
  }

  private getLocationBasedRecommendations(profile: UserProfile): Recommendation[] {
    const recommendations: Recommendation[] = [];

    // Recommend location-specific schemes and services
    recommendations.push({
      id: `loc_${profile.location.state}_schemes`,
      title: `Government Schemes in ${profile.location.state}`,
      description: `Discover government schemes and benefits available in ${profile.location.state}`,
      category: InformationCategory.GOVERNMENT_SCHEMES,
      relevanceScore: 0.8,
      actionRequired: false
    });

    if (profile.location.district) {
      recommendations.push({
        id: `loc_${profile.location.district}_services`,
        title: `Local Services in ${profile.location.district}`,
        description: `Find healthcare, education, and other services in ${profile.location.district}`,
        category: InformationCategory.HEALTHCARE,
        relevanceScore: 0.7,
        actionRequired: false
      });
    }

    return recommendations;
  }

  private getOccupationBasedRecommendations(profile: UserProfile): Recommendation[] {
    const recommendations: Recommendation[] = [];

    switch (profile.occupation.primary) {
      case OccupationType.FARMER:
        recommendations.push({
          id: 'farmer_weather_advisory',
          title: 'Weather Advisory for Farmers',
          description: 'Get latest weather updates and agricultural advisories for your crops',
          category: InformationCategory.AGRICULTURE,
          relevanceScore: 0.9,
          actionRequired: false
        });
        
        recommendations.push({
          id: 'farmer_market_prices',
          title: 'Current Market Prices',
          description: 'Check latest market prices for your crops and plan your sales',
          category: InformationCategory.AGRICULTURE,
          relevanceScore: 0.85,
          actionRequired: false
        });
        break;

      case OccupationType.STUDENT:
        recommendations.push({
          id: 'student_scholarships',
          title: 'Available Scholarships',
          description: 'Explore scholarship opportunities for your education level',
          category: InformationCategory.EDUCATION,
          relevanceScore: 0.9,
          actionRequired: true
        });
        break;

      case OccupationType.HOMEMAKER:
        recommendations.push({
          id: 'homemaker_health_schemes',
          title: 'Family Health Schemes',
          description: 'Learn about health insurance and family welfare schemes',
          category: InformationCategory.HEALTHCARE,
          relevanceScore: 0.8,
          actionRequired: false
        });
        break;
    }

    return recommendations;
  }

  private getInterestBasedRecommendations(profile: UserProfile): Recommendation[] {
    const recommendations: Recommendation[] = [];

    profile.interests.forEach(interest => {
      const category = this.mapInterestToCategory(interest);
      if (category) {
        recommendations.push({
          id: `interest_${interest}`,
          title: `Latest ${interest.replace('-', ' ')} Information`,
          description: `Stay updated with the latest information about ${interest.replace('-', ' ')}`,
          category,
          relevanceScore: 0.6,
          actionRequired: false
        });
      }
    });

    return recommendations;
  }

  private getHistoryBasedRecommendations(profile: UserProfile): Recommendation[] {
    const recommendations: Recommendation[] = [];

    // Analyze interaction history to suggest related content
    const categoryFrequency = new Map<InformationCategory, number>();
    
    profile.interactionHistory.forEach(record => {
      const count = categoryFrequency.get(record.category) || 0;
      categoryFrequency.set(record.category, count + 1);
    });

    // Recommend categories user interacts with most
    const sortedCategories = Array.from(categoryFrequency.entries())
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3);

    sortedCategories.forEach(([category, frequency]) => {
      recommendations.push({
        id: `history_${category}`,
        title: `More ${category} Information`,
        description: `Based on your interests, here's more information about ${category}`,
        category,
        relevanceScore: 0.7,
        actionRequired: false
      });
    });

    return recommendations;
  }

  private getSeasonalRecommendations(profile: UserProfile): Recommendation[] {
    const recommendations: Recommendation[] = [];
    const currentMonth = new Date().getMonth();

    // Seasonal recommendations for farmers
    if (profile.occupation.primary === OccupationType.FARMER) {
      if (currentMonth >= 5 && currentMonth <= 8) { // Monsoon season
        recommendations.push({
          id: 'seasonal_monsoon_farming',
          title: 'Monsoon Farming Tips',
          description: 'Essential tips for farming during monsoon season',
          category: InformationCategory.AGRICULTURE,
          relevanceScore: 0.85,
          actionRequired: false
        });
      }
    }

    // Educational recommendations during admission seasons
    if (profile.occupation.primary === OccupationType.STUDENT || 
        profile.interests.includes('education')) {
      if (currentMonth >= 2 && currentMonth <= 5) { // Admission season
        recommendations.push({
          id: 'seasonal_admissions',
          title: 'College Admissions Open',
          description: 'Check out colleges and courses with open admissions',
          category: InformationCategory.EDUCATION,
          relevanceScore: 0.8,
          actionRequired: true
        });
      }
    }

    return recommendations;
  }

  private deduplicateRecommendations(recommendations: Recommendation[]): Recommendation[] {
    const seen = new Set<string>();
    return recommendations.filter(rec => {
      if (seen.has(rec.id)) {
        return false;
      }
      seen.add(rec.id);
      return true;
    });
  }

  private mapInterestToCategory(interest: string): InformationCategory | null {
    const mapping: Record<string, InformationCategory> = {
      'agriculture': InformationCategory.AGRICULTURE,
      'weather': InformationCategory.AGRICULTURE,
      'crops': InformationCategory.AGRICULTURE,
      'subsidies': InformationCategory.GOVERNMENT_SCHEMES,
      'market-prices': InformationCategory.AGRICULTURE,
      'education': InformationCategory.EDUCATION,
      'scholarships': InformationCategory.EDUCATION,
      'admissions': InformationCategory.EDUCATION,
      'healthcare': InformationCategory.HEALTHCARE,
      'family-schemes': InformationCategory.GOVERNMENT_SCHEMES,
      'government-schemes': InformationCategory.GOVERNMENT_SCHEMES
    };

    return mapping[interest] || null;
  }

  private async learnFromInteraction(userId: string, interaction: InteractionRecord): Promise<void> {
    const profile = this.profiles.get(userId);
    if (!profile) return;

    // Learn from user satisfaction to adjust interests
    if (interaction.satisfaction && interaction.satisfaction >= 4) {
      // High satisfaction - strengthen related interests
      const relatedInterests = this.extractInterestsFromQuery(interaction.query);
      const updatedInterests = this.mergeInterests(profile.interests, relatedInterests);
      
      profile.interests = updatedInterests;
      this.profiles.set(userId, profile);
    }
  }

  private extractInterestsFromQuery(query: string): string[] {
    const interests: string[] = [];
    const queryLower = query.toLowerCase();

    // Simple keyword extraction - in a real system, this would use NLP
    const keywordMap: Record<string, string> = {
      'farm': 'agriculture',
      'crop': 'agriculture',
      'weather': 'weather',
      'school': 'education',
      'college': 'education',
      'health': 'healthcare',
      'doctor': 'healthcare',
      'scheme': 'government-schemes',
      'subsidy': 'subsidies'
    };

    Object.entries(keywordMap).forEach(([keyword, interest]) => {
      if (queryLower.includes(keyword)) {
        interests.push(interest);
      }
    });

    return interests;
  }
}