/**
 * Content Manager Implementation
 * Handles civic information storage, retrieval, and management
 */
import { ContentManager as IContentManager } from '../../interfaces/content';
import { OfflineStorage } from '../../interfaces/storage';
import { QueryIntent, UserProfile, ContentResult, Location, GovernmentScheme, HealthcareInfo, EducationInfo, AgricultureInfo, HealthQuery, EducationQuery, AgricultureQuery } from '../../types/core';
export declare class ContentManager implements IContentManager {
    private storage;
    private contentCache;
    private isInitialized;
    constructor(storage: OfflineStorage);
    /**
     * Initialize the content manager with sample data
     */
    initialize(loadSampleData?: boolean): Promise<void>;
    /**
     * Search content based on query intent and user profile
     */
    searchContent(query: QueryIntent, userProfile: UserProfile): Promise<ContentResult[]>;
    /**
     * Get government schemes by location
     */
    getSchemesByLocation(location: Location): Promise<GovernmentScheme[]>;
    /**
     * Get healthcare information based on query
     */
    getHealthcareInfo(query: HealthQuery): Promise<HealthcareInfo>;
    /**
     * Get education information based on query
     */
    getEducationInfo(query: EducationQuery): Promise<EducationInfo>;
    /**
     * Get agriculture information based on query
     */
    getAgricultureInfo(query: AgricultureQuery): Promise<AgricultureInfo>;
    private getContentByCategory;
    private filterContentByQuery;
    private calculateRelevanceScores;
    private convertToContentResult;
    private isSchemeApplicableToLocation;
    private convertToGovernmentScheme;
    private findRelevantHealthContent;
    private convertToHealthcareInfo;
    private getDefaultHealthcareInfo;
    private findRelevantEducationContent;
    private convertToEducationInfo;
    private getDefaultEducationInfo;
    private findRelevantAgricultureContent;
    private convertToAgricultureInfo;
    private getDefaultAgricultureInfo;
    private loadSampleContent;
    private isContentRelevantToLocation;
    private matchesQueryEntities;
    private calculateEntityMatchScore;
    private isContentRelevantToOccupation;
    private calculateFreshnessScore;
    private extractTitle;
    private formatContent;
}
//# sourceMappingURL=ContentManager.d.ts.map