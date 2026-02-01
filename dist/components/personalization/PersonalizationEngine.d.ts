/**
 * Personalization Engine Implementation
 * Handles user profiling and content customization
 */
import { PersonalizationEngine as IPersonalizationEngine } from '../../interfaces/personalization';
import { UserBasicInfo, UserProfile, ProfileUpdate, ContentResult, Recommendation, InteractionRecord } from '../../types/core';
export declare class PersonalizationEngine implements IPersonalizationEngine {
    private profiles;
    private interactionHistory;
    /**
     * Create a new user profile from basic information
     */
    createUserProfile(basicInfo: UserBasicInfo): Promise<UserProfile>;
    /**
     * Update an existing user profile
     */
    updateProfile(userId: string, updates: ProfileUpdate): Promise<void>;
    /**
     * Personalize content based on user profile
     */
    personalizeContent(content: ContentResult[], profile: UserProfile): Promise<ContentResult[]>;
    /**
     * Get personalized recommendations for a user
     */
    getRecommendations(profile: UserProfile): Promise<Recommendation[]>;
    /**
     * Record user interaction for learning
     */
    recordInteraction(userId: string, interaction: InteractionRecord): Promise<void>;
    /**
     * Get user profile by ID
     */
    getUserProfile(userId: string): Promise<UserProfile | null>;
    private generateUserId;
    private inferInterestsFromOccupation;
    private mergeInterests;
    private calculatePersonalizedScore;
    private calculateInterestMatch;
    private calculateLocationRelevance;
    private calculateOccupationRelevance;
    private calculateHistoryBonus;
    private calculateRecencyBonus;
    private filterContentByProfile;
    private getMaxResultsForProfile;
    private getLocationBasedRecommendations;
    private getOccupationBasedRecommendations;
    private getInterestBasedRecommendations;
    private getHistoryBasedRecommendations;
    private getSeasonalRecommendations;
    private deduplicateRecommendations;
    private mapInterestToCategory;
    private learnFromInteraction;
    private extractInterestsFromQuery;
}
//# sourceMappingURL=PersonalizationEngine.d.ts.map