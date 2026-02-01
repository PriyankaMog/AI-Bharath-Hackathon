/**
 * Content Management Component Interfaces
 * Handles civic information storage, retrieval, and management
 */
import { QueryIntent, UserProfile, ContentResult, Location, GovernmentScheme, HealthcareInfo, EducationInfo, AgricultureInfo, HealthQuery, EducationQuery, AgricultureQuery } from '../types/core';
export interface ContentManager {
    searchContent(query: QueryIntent, userProfile: UserProfile): Promise<ContentResult[]>;
    getSchemesByLocation(location: Location): Promise<GovernmentScheme[]>;
    getHealthcareInfo(query: HealthQuery): Promise<HealthcareInfo>;
    getEducationInfo(query: EducationQuery): Promise<EducationInfo>;
    getAgricultureInfo(query: AgricultureQuery): Promise<AgricultureInfo>;
}
//# sourceMappingURL=content.d.ts.map