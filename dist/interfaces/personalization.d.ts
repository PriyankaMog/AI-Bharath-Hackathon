/**
 * Personalization Engine Component Interfaces
 * Handles user profiling and content customization
 */
import { UserBasicInfo, UserProfile, ProfileUpdate, ContentResult, Recommendation } from '../types/core';
export interface PersonalizationEngine {
    createUserProfile(basicInfo: UserBasicInfo): Promise<UserProfile>;
    updateProfile(userId: string, updates: ProfileUpdate): Promise<void>;
    personalizeContent(content: ContentResult[], profile: UserProfile): Promise<ContentResult[]>;
    getRecommendations(profile: UserProfile): Promise<Recommendation[]>;
}
//# sourceMappingURL=personalization.d.ts.map