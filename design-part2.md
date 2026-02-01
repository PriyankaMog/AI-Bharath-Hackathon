# GramAI Design Document - Part 2

## Data Models and Interfaces

### TypeScript Interfaces

```typescript
// Voice Interface
interface VoiceInterface {
  startListening(): Promise<void>
  stopListening(): Promise<string>
  speak(text: string, language: Language): Promise<void>
  setNoiseThreshold(threshold: number): void
  getAudioQuality(): AudioQualityMetrics
}

// Speech Recognition
interface SpeechRecognition {
  recognize(audioData: AudioBuffer, language: Language): Promise<RecognitionResult>
  loadLanguageModel(language: Language): Promise<void>
  calibrateForUser(userSamples: AudioBuffer[]): Promise<void>
}

// Language Processor
interface LanguageProcessor {
  processQuery(text: string, language: Language): Promise<QueryIntent>
  extractEntities(text: string): Promise<Entity[]>
  classifyIntent(text: string): Promise<IntentClassification>
}

// Content Manager
interface ContentManager {
  searchContent(query: QueryIntent, userProfile: UserProfile): Promise<ContentResult[]>
  getSchemesByLocation(location: Location): Promise<GovernmentScheme[]>
  getHealthcareInfo(query: HealthQuery): Promise<HealthcareInfo>
  getEducationInfo(query: EducationQuery): Promise<EducationInfo>
  getAgricultureInfo(query: AgricultureQuery): Promise<AgricultureInfo>
}

// Personalization Engine
interface PersonalizationEngine {
  createUserProfile(basicInfo: UserBasicInfo): Promise<UserProfile>
  updateProfile(userId: string, updates: ProfileUpdate): Promise<void>
  personalizeContent(content: ContentResult[], profile: UserProfile): Promise<ContentResult[]>
  getRecommendations(profile: UserProfile): Promise<Recommendation[]>
}

// Offline Storage
interface OfflineStorage {
  storeContent(content: ContentItem[]): Promise<void>
  retrieveContent(query: StorageQuery): Promise<ContentItem[]>
  updateContent(updates: ContentUpdate[]): Promise<void>
  cleanupOldContent(retentionPolicy: RetentionPolicy): Promise<void>
  getStorageStats(): Promise<StorageStats>
}

// Sync Engine
interface SyncEngine {
  startSync(): Promise<SyncResult>
  scheduleSync(interval: number): void
  resolveSyncConflicts(conflicts: SyncConflict[]): Promise<void>
  getSyncStatus(): Promise<SyncStatus>
}

// Analytics Dashboard
interface AnalyticsDashboard {
  generateUsageReport(filters: ReportFilters): Promise<UsageReport>
  getCommunityInsights(region: Region): Promise<CommunityInsights>
  exportData(format: ExportFormat, filters: ReportFilters): Promise<ExportResult>
  getQueryTrends(timeRange: TimeRange): Promise<QueryTrend[]>
}
```

### Data Structures

```typescript
// User Models
interface UserProfile {
  id: string
  location: Location
  occupation: Occupation
  language: Language
  interests: string[]
  interactionHistory: InteractionRecord[]
}

interface Location {
  state: string
  district: string
  taluk: string
  village: string
  coordinates?: GeoCoordinates
}

// Content Models
interface GovernmentScheme {
  id: string
  name: string
  description: string
  eligibilityCriteria: EligibilityCriteria
  applicationProcess: ApplicationStep[]
  requiredDocuments: Document[]
  deadlines: Date[]
  benefitAmount?: number
  applicableRegions: Location[]
}

interface HealthcareInfo {
  id: string
  type: HealthInfoType
  content: string
  severity: SeverityLevel
  applicableAge: AgeRange
  relatedFacilities: HealthcareFacility[]
  emergencyContacts: Contact[]
}

// Enumerations
enum Language {
  KANNADA = 'kn',
  TULU = 'tu',
  ENGLISH = 'en'
}

enum InformationCategory {
  GOVERNMENT_SCHEMES = 'schemes',
  HEALTHCARE = 'healthcare',
  EDUCATION = 'education',
  AGRICULTURE = 'agriculture'
}
```