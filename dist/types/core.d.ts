/**
 * Core data structures for the GramAI Civic Assistant system
 */
import { Language, InformationCategory, OccupationType, FarmingType, SeverityLevel, HealthInfoType, EducationType, Season, EntityType, ConflictType, ExportFormat } from './enums';
export interface GeoCoordinates {
    latitude: number;
    longitude: number;
}
export interface Location {
    state: string;
    district: string;
    taluk: string;
    village: string;
    coordinates?: GeoCoordinates;
}
export interface DeviceInfo {
    model: string;
    osVersion: string;
    ramSize: number;
    storageSize: number;
    batteryLevel?: number;
}
export interface Occupation {
    primary: OccupationType;
    secondary?: OccupationType;
    farmingType?: FarmingType;
    landSize?: number;
}
export interface UserBasicInfo {
    location: Location;
    occupation: Occupation;
    preferredLanguage: Language;
    deviceCapabilities: DeviceInfo;
}
export interface InteractionRecord {
    timestamp: Date;
    query: string;
    category: InformationCategory;
    satisfaction?: number;
}
export interface UserProfile {
    id: string;
    location: Location;
    occupation: Occupation;
    language: Language;
    interests: string[];
    interactionHistory: InteractionRecord[];
}
export interface ProfileUpdate {
    location?: Partial<Location>;
    occupation?: Partial<Occupation>;
    language?: Language;
    interests?: string[];
}
export interface Contact {
    name: string;
    phone: string;
    email?: string;
    address?: string;
}
export interface Document {
    name: string;
    type: string;
    required: boolean;
    description: string;
}
export interface ApplicationStep {
    stepNumber: number;
    description: string;
    requiredDocuments: Document[];
    estimatedTime: string;
}
export interface EligibilityCriteria {
    ageRange?: {
        min: number;
        max: number;
    };
    incomeLimit?: number;
    location?: Location[];
    occupation?: OccupationType[];
    other?: string[];
}
export interface AgeRange {
    min: number;
    max: number;
}
export interface GovernmentScheme {
    id: string;
    name: string;
    description: string;
    eligibilityCriteria: EligibilityCriteria;
    applicationProcess: ApplicationStep[];
    requiredDocuments: Document[];
    deadlines: Date[];
    benefitAmount?: number;
    applicableRegions: Location[];
}
export interface HealthcareFacility {
    id: string;
    name: string;
    type: string;
    location: Location;
    contact: Contact;
    services: string[];
    operatingHours: string;
}
export interface HealthcareInfo {
    id: string;
    type: HealthInfoType;
    content: string;
    severity: SeverityLevel;
    applicableAge: AgeRange;
    relatedFacilities: HealthcareFacility[];
    emergencyContacts: Contact[];
}
export interface Scholarship {
    id: string;
    name: string;
    amount: number;
    eligibility: EligibilityCriteria;
    applicationDeadline: Date;
}
export interface EducationInfo {
    id: string;
    type: EducationType;
    institutionName: string;
    location: Location;
    admissionProcess: ApplicationStep[];
    scholarships: Scholarship[];
    contactInfo: Contact;
}
export interface CultivationStep {
    phase: string;
    description: string;
    timing: string;
    resources: string[];
}
export interface PestInfo {
    name: string;
    description: string;
    symptoms: string[];
    treatment: string[];
    prevention: string[];
}
export interface PriceInfo {
    crop: string;
    price: number;
    unit: string;
    market: string;
    date: Date;
}
export interface WeatherInfo {
    temperature: {
        min: number;
        max: number;
    };
    humidity: number;
    rainfall: number;
    advisory: string;
    date: Date;
}
export interface AgricultureInfo {
    id: string;
    cropType: string;
    season: Season;
    cultivationSteps: CultivationStep[];
    pestManagement: PestInfo[];
    marketPrices: PriceInfo[];
    weatherAdvisory: WeatherInfo;
}
export interface ContentMetadata {
    author: string;
    source: string;
    reliability: number;
    lastVerified: Date;
    tags: string[];
}
export interface ContentItem {
    id: string;
    category: InformationCategory;
    language: Language;
    content: any;
    metadata: ContentMetadata;
    version: number;
    lastUpdated: Date;
}
export interface ContentResult {
    id: string;
    title: string;
    content: string;
    category: InformationCategory;
    relevanceScore: number;
    lastUpdated: Date;
}
export interface Entity {
    type: EntityType;
    value: string;
    confidence: number;
}
export interface IntentClassification {
    intent: string;
    confidence: number;
    category: InformationCategory;
}
export interface QueryIntent {
    intent: string;
    entities: Entity[];
    confidence: number;
    category: InformationCategory;
}
export interface HealthQuery {
    symptoms?: string[];
    facilityType?: string;
    urgency: SeverityLevel;
    location?: Location;
}
export interface EducationQuery {
    level: EducationType;
    location?: Location;
    budget?: number;
    interests?: string[];
}
export interface AgricultureQuery {
    cropType?: string;
    season?: Season;
    location: Location;
    queryType: 'cultivation' | 'pest' | 'weather' | 'market';
}
export interface StorageQuery {
    category?: InformationCategory;
    language?: Language;
    location?: Location;
    keywords?: string[];
    limit?: number;
}
export interface ContentUpdate {
    id: string;
    content?: Partial<ContentItem>;
    operation: 'create' | 'update' | 'delete';
}
export interface RetentionPolicy {
    maxAge: number;
    maxSize: number;
    priorityCategories: InformationCategory[];
}
export interface StorageStats {
    totalSpace: number;
    usedSpace: number;
    contentCount: number;
    lastCleanup: Date;
}
export interface ConflictResolution {
    strategy: 'local' | 'remote' | 'merge' | 'manual';
    resolvedContent?: any;
}
export interface SyncConflict {
    itemId: string;
    localVersion: number;
    remoteVersion: number;
    conflictType: ConflictType;
    resolution?: ConflictResolution;
}
export interface SyncStatus {
    isOnline: boolean;
    lastSync: Date;
    nextSync: Date;
    pendingItems: number;
    conflicts: SyncConflict[];
}
export interface SyncResult {
    success: boolean;
    itemsSynced: number;
    conflicts: SyncConflict[];
    duration: number;
    nextSyncTime: Date;
}
export interface TimeRange {
    start: Date;
    end: Date;
}
export interface Region {
    state?: string;
    district?: string;
    taluk?: string;
}
export interface ReportFilters {
    timeRange: TimeRange;
    region?: Region;
    category?: InformationCategory;
    language?: Language;
}
export interface CategoryStats {
    category: InformationCategory;
    queryCount: number;
    uniqueUsers: number;
}
export interface RegionalStats {
    region: Region;
    queryCount: number;
    uniqueUsers: number;
    topCategories: InformationCategory[];
}
export interface QueryTrend {
    query: string;
    count: number;
    category: InformationCategory;
    trend: 'increasing' | 'decreasing' | 'stable';
}
export interface UsageReport {
    totalQueries: number;
    uniqueUsers: number;
    topCategories: CategoryStats[];
    regionalBreakdown: RegionalStats[];
    timeRange: TimeRange;
}
export interface CommunityInsights {
    region: Region;
    topNeeds: string[];
    informationGaps: string[];
    engagementMetrics: {
        averageSessionDuration: number;
        returnUserRate: number;
        satisfactionScore: number;
    };
}
export interface ExportResult {
    format: ExportFormat;
    filePath: string;
    size: number;
    generatedAt: Date;
}
export interface Recommendation {
    id: string;
    title: string;
    description: string;
    category: InformationCategory;
    relevanceScore: number;
    actionRequired?: boolean;
}
//# sourceMappingURL=core.d.ts.map