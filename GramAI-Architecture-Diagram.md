# GramAI Civic Assistant - System Architecture

## High-Level Architecture Overview

```mermaid
graph TB
    subgraph "Mobile Device (Offline-First)"
        subgraph "User Interface Layer"
            UI[Voice Interface]
            TTS[Text-to-Speech]
        end
        
        subgraph "Processing Layer"
            ASR[Speech Recognition Engine]
            LP[Language Processor]
            PE[Personalization Engine]
        end
        
        subgraph "Content Layer"
            CM[Content Manager]
            OS[Offline Storage]
        end
        
        subgraph "Sync Layer"
            SE[Sync Engine]
            NM[Network Monitor]
        end
        
        subgraph "MCP Integration Layer"
            MCP_CLIENT[MCP Client]
            MCP_ROUTER[MCP Router]
        end
    end
    
    subgraph "MCP Server Ecosystem"
        subgraph "Government Data MCP Servers"
            GOV_MCP[Government Schemes MCP]
            POLICY_MCP[Policy Documents MCP]
            FORMS_MCP[Application Forms MCP]
        end
        
        subgraph "Healthcare MCP Servers"
            HEALTH_MCP[Healthcare Facilities MCP]
            MEDICAL_MCP[Medical Information MCP]
            EMERGENCY_MCP[Emergency Services MCP]
        end
        
        subgraph "Education MCP Servers"
            EDU_MCP[Educational Institutions MCP]
            SCHOLAR_MCP[Scholarships MCP]
            SKILL_MCP[Skill Development MCP]
        end
        
        subgraph "Agriculture MCP Servers"
            AGRI_MCP[Crop Information MCP]
            WEATHER_MCP[Weather Data MCP]
            MARKET_MCP[Market Prices MCP]
        end
        
        subgraph "Utility MCP Servers"
            TRANSLATE_MCP[Translation MCP]
            LOCATION_MCP[Location Services MCP]
            ANALYTICS_MCP[Analytics MCP]
        end
    end
    
    subgraph "Backend Services (Cloud)"
        subgraph "API Layer"
            GW[API Gateway]
            AUTH[Authentication]
            MCP_GATEWAY[MCP Gateway]
        end
        
        subgraph "Content Services"
            CMS[Content Management Service]
            ML[ML Models Service]
            SYNC[Sync Service]
        end
        
        subgraph "Data Layer"
            CDB[(Content Database)]
            UDB[(User Data)]
            CACHE[(Redis Cache)]
        end
    end
    
    subgraph "Analytics Platform"
        subgraph "Dashboard"
            AD[Analytics Dashboard]
            REP[Report Generator]
        end
        
        subgraph "Processing"
            AP[Analytics Processor]
            AGG[Data Aggregator]
        end
        
        subgraph "Storage"
            ADB[(Analytics Database)]
            DW[(Data Warehouse)]
        end
    end
    
    %% User Interaction Flow
    UI --> ASR
    ASR --> LP
    LP --> PE
    PE --> CM
    CM --> OS
    TTS --> UI
    
    %% MCP Integration Flow
    CM --> MCP_CLIENT
    MCP_CLIENT --> MCP_ROUTER
    MCP_ROUTER --> GOV_MCP
    MCP_ROUTER --> HEALTH_MCP
    MCP_ROUTER --> EDU_MCP
    MCP_ROUTER --> AGRI_MCP
    MCP_ROUTER --> TRANSLATE_MCP
    MCP_ROUTER --> LOCATION_MCP
    
    %% Sync Flow
    SE --> NM
    SE <--> GW
    OS <--> SE
    
    %% Backend Flow
    GW --> AUTH
    GW --> CMS
    GW --> SYNC
    GW --> MCP_GATEWAY
    MCP_GATEWAY --> GOV_MCP
    MCP_GATEWAY --> HEALTH_MCP
    MCP_GATEWAY --> EDU_MCP
    MCP_GATEWAY --> AGRI_MCP
    CMS --> CDB
    SYNC --> UDB
    ML --> CACHE
    
    %% Analytics Flow
    SE -.-> AP
    ANALYTICS_MCP -.-> AP
    AP --> AGG
    AGG --> ADB
    AD --> ADB
    REP --> DW
    
    %% Styling
    classDef mobile fill:#e3f2fd,stroke:#1976d2,stroke-width:2px
    classDef backend fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef analytics fill:#e8f5e8,stroke:#388e3c,stroke-width:2px
    classDef storage fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    classDef mcp fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    
    class UI,TTS,ASR,LP,PE,CM,SE,NM,MCP_CLIENT,MCP_ROUTER mobile
    class GW,AUTH,CMS,ML,SYNC,MCP_GATEWAY backend
    class AD,REP,AP,AGG analytics
    class OS,CDB,UDB,CACHE,ADB,DW storage
    class GOV_MCP,HEALTH_MCP,EDU_MCP,AGRI_MCP,POLICY_MCP,FORMS_MCP,MEDICAL_MCP,EMERGENCY_MCP,SCHOLAR_MCP,SKILL_MCP,WEATHER_MCP,MARKET_MCP,TRANSLATE_MCP,LOCATION_MCP,ANALYTICS_MCP mcp
```

## MCP Server Architecture

```mermaid
graph TB
    subgraph "MCP Client (Mobile App)"
        CLIENT[MCP Client]
        ROUTER[MCP Router]
        CACHE_MCP[MCP Response Cache]
    end
    
    subgraph "MCP Protocol Layer"
        PROTOCOL[MCP Protocol Handler]
        AUTH_MCP[MCP Authentication]
        RATE_LIMIT[Rate Limiting]
    end
    
    subgraph "Government Services MCP Servers"
        subgraph "Schemes MCP Server"
            GOV_HANDLER[Request Handler]
            GOV_DB[(Schemes Database)]
            GOV_API[Government API]
        end
        
        subgraph "Policy MCP Server"
            POLICY_HANDLER[Policy Handler]
            POLICY_DB[(Policy Documents)]
            POLICY_SEARCH[Document Search]
        end
        
        subgraph "Forms MCP Server"
            FORMS_HANDLER[Forms Handler]
            FORMS_DB[(Application Forms)]
            FORMS_GEN[Form Generator]
        end
    end
    
    subgraph "Healthcare MCP Servers"
        subgraph "Facilities MCP Server"
            HEALTH_HANDLER[Facility Handler]
            HEALTH_DB[(Healthcare DB)]
            HEALTH_API[Healthcare API]
        end
        
        subgraph "Medical Info MCP Server"
            MED_HANDLER[Medical Handler]
            MED_DB[(Medical Knowledge)]
            MED_VALIDATE[Content Validator]
        end
        
        subgraph "Emergency MCP Server"
            EMERG_HANDLER[Emergency Handler]
            EMERG_DB[(Emergency Contacts)]
            EMERG_ALERT[Alert System]
        end
    end
    
    subgraph "Education MCP Servers"
        subgraph "Institutions MCP Server"
            EDU_HANDLER[Education Handler]
            EDU_DB[(Schools Database)]
            EDU_API[Education API]
        end
        
        subgraph "Scholarships MCP Server"
            SCHOLAR_HANDLER[Scholarship Handler]
            SCHOLAR_DB[(Scholarships DB)]
            SCHOLAR_MATCH[Eligibility Matcher]
        end
    end
    
    subgraph "Agriculture MCP Servers"
        subgraph "Crop Info MCP Server"
            CROP_HANDLER[Crop Handler]
            CROP_DB[(Crop Database)]
            CROP_AI[AI Recommendations]
        end
        
        subgraph "Weather MCP Server"
            WEATHER_HANDLER[Weather Handler]
            WEATHER_API[Weather Service]
            WEATHER_FORECAST[Forecast Engine]
        end
        
        subgraph "Market MCP Server"
            MARKET_HANDLER[Market Handler]
            MARKET_DB[(Price Database)]
            MARKET_API[Market API]
        end
    end
    
    subgraph "Utility MCP Servers"
        subgraph "Translation MCP Server"
            TRANS_HANDLER[Translation Handler]
            TRANS_ENGINE[Translation Engine]
            TRANS_CACHE[(Translation Cache)]
        end
        
        subgraph "Location MCP Server"
            LOC_HANDLER[Location Handler]
            LOC_API[Maps API]
            LOC_GEOCODE[Geocoding Service]
        end
        
        subgraph "Analytics MCP Server"
            ANALYTICS_HANDLER[Analytics Handler]
            ANALYTICS_PROC[Data Processor]
            ANALYTICS_STORE[(Analytics Store)]
        end
    end
    
    %% Client to Protocol
    CLIENT --> PROTOCOL
    ROUTER --> PROTOCOL
    PROTOCOL --> AUTH_MCP
    AUTH_MCP --> RATE_LIMIT
    
    %% Protocol to MCP Servers
    RATE_LIMIT --> GOV_HANDLER
    RATE_LIMIT --> POLICY_HANDLER
    RATE_LIMIT --> FORMS_HANDLER
    RATE_LIMIT --> HEALTH_HANDLER
    RATE_LIMIT --> MED_HANDLER
    RATE_LIMIT --> EMERG_HANDLER
    RATE_LIMIT --> EDU_HANDLER
    RATE_LIMIT --> SCHOLAR_HANDLER
    RATE_LIMIT --> CROP_HANDLER
    RATE_LIMIT --> WEATHER_HANDLER
    RATE_LIMIT --> MARKET_HANDLER
    RATE_LIMIT --> TRANS_HANDLER
    RATE_LIMIT --> LOC_HANDLER
    RATE_LIMIT --> ANALYTICS_HANDLER
    
    %% Internal MCP Server Connections
    GOV_HANDLER --> GOV_DB
    GOV_HANDLER --> GOV_API
    POLICY_HANDLER --> POLICY_DB
    POLICY_HANDLER --> POLICY_SEARCH
    FORMS_HANDLER --> FORMS_DB
    FORMS_HANDLER --> FORMS_GEN
    
    HEALTH_HANDLER --> HEALTH_DB
    HEALTH_HANDLER --> HEALTH_API
    MED_HANDLER --> MED_DB
    MED_HANDLER --> MED_VALIDATE
    EMERG_HANDLER --> EMERG_DB
    EMERG_HANDLER --> EMERG_ALERT
    
    EDU_HANDLER --> EDU_DB
    EDU_HANDLER --> EDU_API
    SCHOLAR_HANDLER --> SCHOLAR_DB
    SCHOLAR_HANDLER --> SCHOLAR_MATCH
    
    CROP_HANDLER --> CROP_DB
    CROP_HANDLER --> CROP_AI
    WEATHER_HANDLER --> WEATHER_API
    WEATHER_HANDLER --> WEATHER_FORECAST
    MARKET_HANDLER --> MARKET_DB
    MARKET_HANDLER --> MARKET_API
    
    TRANS_HANDLER --> TRANS_ENGINE
    TRANS_HANDLER --> TRANS_CACHE
    LOC_HANDLER --> LOC_API
    LOC_HANDLER --> LOC_GEOCODE
    ANALYTICS_HANDLER --> ANALYTICS_PROC
    ANALYTICS_HANDLER --> ANALYTICS_STORE
    
    %% Caching
    CLIENT --> CACHE_MCP
    CACHE_MCP -.-> PROTOCOL
    
    %% Styling
    classDef client fill:#e3f2fd,stroke:#1976d2,stroke-width:2px
    classDef protocol fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef government fill:#e8f5e8,stroke:#388e3c,stroke-width:2px
    classDef healthcare fill:#ffebee,stroke:#d32f2f,stroke-width:2px
    classDef education fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    classDef agriculture fill:#f1f8e9,stroke:#689f38,stroke-width:2px
    classDef utility fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    classDef database fill:#fff8e1,stroke:#ffa000,stroke-width:2px
    
    class CLIENT,ROUTER,CACHE_MCP client
    class PROTOCOL,AUTH_MCP,RATE_LIMIT protocol
    class GOV_HANDLER,POLICY_HANDLER,FORMS_HANDLER,GOV_API,POLICY_SEARCH,FORMS_GEN government
    class HEALTH_HANDLER,MED_HANDLER,EMERG_HANDLER,HEALTH_API,MED_VALIDATE,EMERG_ALERT healthcare
    class EDU_HANDLER,SCHOLAR_HANDLER,EDU_API,SCHOLAR_MATCH education
    class CROP_HANDLER,WEATHER_HANDLER,MARKET_HANDLER,CROP_AI,WEATHER_FORECAST,MARKET_API agriculture
    class TRANS_HANDLER,LOC_HANDLER,ANALYTICS_HANDLER,TRANS_ENGINE,LOC_API,LOC_GEOCODE,ANALYTICS_PROC utility
    class GOV_DB,POLICY_DB,FORMS_DB,HEALTH_DB,MED_DB,EMERG_DB,EDU_DB,SCHOLAR_DB,CROP_DB,MARKET_DB,TRANS_CACHE,ANALYTICS_STORE database
```

## MCP Server Communication Flow

```mermaid
sequenceDiagram
    participant App as Mobile App
    participant Client as MCP Client
    participant Router as MCP Router
    participant Auth as MCP Auth
    participant GovMCP as Government MCP
    participant HealthMCP as Healthcare MCP
    participant EduMCP as Education MCP
    participant AgriMCP as Agriculture MCP
    
    App->>Client: Request Government Schemes
    Client->>Router: Route Request
    Router->>Auth: Authenticate Request
    Auth->>GovMCP: Authorized Request
    GovMCP->>GovMCP: Query Schemes Database
    GovMCP->>Router: Schemes Data
    Router->>Client: Formatted Response
    Client->>App: Schemes Information
    
    Note over App,AgriMCP: Parallel Requests for Different Categories
    
    App->>Client: Request Healthcare + Agriculture Info
    par Healthcare Request
        Client->>Router: Healthcare Query
        Router->>HealthMCP: Route to Healthcare
        HealthMCP->>Router: Healthcare Data
    and Agriculture Request
        Client->>Router: Agriculture Query
        Router->>AgriMCP: Route to Agriculture
        AgriMCP->>Router: Agriculture Data
    end
    Router->>Client: Combined Response
    Client->>App: Integrated Information
```

```mermaid
sequenceDiagram
    participant User
    participant VoiceInterface
    participant SpeechRecognition
    participant LanguageProcessor
    participant PersonalizationEngine
    participant ContentManager
    participant OfflineStorage
    participant SyncEngine
    participant Backend
    
    User->>VoiceInterface: Voice Query (Kannada/Tulu)
    VoiceInterface->>SpeechRecognition: Audio Buffer
    SpeechRecognition->>LanguageProcessor: Recognized Text
    LanguageProcessor->>PersonalizationEngine: Query Intent + Entities
    PersonalizationEngine->>ContentManager: Personalized Query
    ContentManager->>OfflineStorage: Content Search
    OfflineStorage->>ContentManager: Relevant Content
    ContentManager->>PersonalizationEngine: Filtered Results
    PersonalizationEngine->>VoiceInterface: Personalized Response
    VoiceInterface->>User: Voice Response
    
    Note over SyncEngine: Background Process
    SyncEngine->>Backend: Sync Request (when online)
    Backend->>SyncEngine: Updated Content
    SyncEngine->>OfflineStorage: Store New Content
```

## Data Flow Architecture

```mermaid
graph LR
    subgraph "Input Processing"
        A[Voice Input] --> B[Speech Recognition]
        B --> C[Language Processing]
        C --> D[Intent Classification]
    end
    
    subgraph "Content Processing"
        D --> E[Personalization Engine]
        E --> F[Content Manager]
        F --> G[Content Filtering]
        G --> H[Relevance Scoring]
    end
    
    subgraph "Storage & Sync"
        H --> I[Offline Storage]
        I <--> J[Sync Engine]
        J <--> K[Backend Services]
    end
    
    subgraph "Output Generation"
        H --> L[Response Generation]
        L --> M[Text-to-Speech]
        M --> N[Voice Output]
    end
    
    subgraph "Analytics"
        E -.-> O[Usage Analytics]
        F -.-> O
        O --> P[Analytics Dashboard]
    end
```

## Technology Stack

```mermaid
graph TB
    subgraph "Frontend (Mobile App)"
        A1[React Native / Flutter]
        A2[TypeScript/JavaScript]
        A3[SQLite (Local Storage)]
        A4[WebRTC (Audio)]
    end
    
    subgraph "Backend Services"
        B1[Node.js / Python]
        B2[Express.js / FastAPI]
        B3[PostgreSQL]
        B4[Redis Cache]
        B5[Docker Containers]
    end
    
    subgraph "ML/AI Services"
        C1[TensorFlow Lite]
        C2[Local Speech Models]
        C3[NLP Processing]
        C4[Offline ML Models]
    end
    
    subgraph "Infrastructure"
        D1[AWS/Azure Cloud]
        D2[CDN for Content]
        D3[Load Balancers]
        D4[Monitoring & Logging]
    end
    
    A1 --> B1
    B1 --> B3
    B1 --> B4
    A3 --> C1
    C2 --> C3
    B1 --> D1
```

## Deployment Architecture

```mermaid
graph TB
    subgraph "Mobile Devices"
        M1[Android App]
        M2[Offline Storage]
        M3[Local ML Models]
    end
    
    subgraph "Edge/CDN"
        E1[Content Delivery Network]
        E2[Edge Caching]
    end
    
    subgraph "Cloud Infrastructure"
        subgraph "Load Balancing"
            LB[Load Balancer]
        end
        
        subgraph "Application Tier"
            AS1[App Server 1]
            AS2[App Server 2]
            AS3[App Server N]
        end
        
        subgraph "Data Tier"
            DB1[(Primary DB)]
            DB2[(Replica DB)]
            CACHE[(Redis Cluster)]
        end
        
        subgraph "Analytics Tier"
            AN1[Analytics Service]
            DW[(Data Warehouse)]
        end
    end
    
    M1 <--> E1
    E1 <--> LB
    LB --> AS1
    LB --> AS2
    LB --> AS3
    AS1 --> DB1
    AS2 --> DB1
    AS3 --> DB1
    DB1 --> DB2
    AS1 --> CACHE
    AS2 --> CACHE
    AS3 --> CACHE
    AS1 -.-> AN1
    AS2 -.-> AN1
    AS3 -.-> AN1
    AN1 --> DW
```

## Security Architecture

```mermaid
graph TB
    subgraph "Mobile Security"
        MS1[App Sandboxing]
        MS2[Local Encryption]
        MS3[Biometric Auth]
        MS4[Certificate Pinning]
    end
    
    subgraph "Network Security"
        NS1[TLS 1.3 Encryption]
        NS2[API Rate Limiting]
        NS3[DDoS Protection]
        NS4[WAF - Web App Firewall]
    end
    
    subgraph "Backend Security"
        BS1[OAuth 2.0 / JWT]
        BS2[Database Encryption]
        BS3[Audit Logging]
        BS4[Access Controls]
    end
    
    subgraph "Data Privacy"
        DP1[Data Anonymization]
        DP2[GDPR Compliance]
        DP3[Consent Management]
        DP4[Data Retention Policies]
    end
    
    MS1 --> NS1
    NS1 --> BS1
    BS1 --> DP1
    MS2 --> BS2
    NS2 --> BS4
    NS3 --> BS3
    MS3 --> DP3
    MS4 --> DP2
```

## Key Architectural Principles

### 1. Offline-First Design
- All core functionality works without internet
- Local storage with intelligent caching
- Background synchronization when online

### 2. Multi-Language Support
- Local speech recognition models
- Language-specific content processing
- Cultural context awareness

### 3. Low-Resource Optimization
- Efficient memory usage (< 2GB RAM)
- Battery optimization
- Minimal network usage

### 4. Privacy by Design
- Local data processing
- Encrypted storage and transmission
- User consent management

### 5. Scalable Architecture
- Microservices backend
- Horizontal scaling capability
- CDN for content distribution

### 6. Analytics & Insights
- Anonymized usage analytics
- Community insights generation
- Policy-relevant reporting

This architecture ensures the GramAI Civic Assistant can serve rural communities effectively with reliable offline operation, multi-language support, and privacy-focused design.

## MCP Server Configuration

### MCP Server Registry
```json
{
  "mcpServers": {
    "government-schemes": {
      "command": "uvx",
      "args": ["gramai-government-schemes-mcp@latest"],
      "env": {
        "GOV_API_KEY": "${GOV_API_KEY}",
        "FASTMCP_LOG_LEVEL": "INFO"
      },
      "disabled": false,
      "autoApprove": ["get_schemes", "search_schemes", "get_eligibility"]
    },
    "healthcare-facilities": {
      "command": "uvx", 
      "args": ["gramai-healthcare-mcp@latest"],
      "env": {
        "HEALTH_API_KEY": "${HEALTH_API_KEY}",
        "FASTMCP_LOG_LEVEL": "INFO"
      },
      "disabled": false,
      "autoApprove": ["find_facilities", "get_emergency_contacts"]
    },
    "education-services": {
      "command": "uvx",
      "args": ["gramai-education-mcp@latest"], 
      "env": {
        "EDU_API_KEY": "${EDU_API_KEY}",
        "FASTMCP_LOG_LEVEL": "INFO"
      },
      "disabled": false,
      "autoApprove": ["search_schools", "find_scholarships"]
    },
    "agriculture-info": {
      "command": "uvx",
      "args": ["gramai-agriculture-mcp@latest"],
      "env": {
        "WEATHER_API_KEY": "${WEATHER_API_KEY}",
        "MARKET_API_KEY": "${MARKET_API_KEY}",
        "FASTMCP_LOG_LEVEL": "INFO"
      },
      "disabled": false,
      "autoApprove": ["get_weather", "get_crop_info", "get_market_prices"]
    },
    "translation-service": {
      "command": "uvx",
      "args": ["gramai-translation-mcp@latest"],
      "env": {
        "TRANSLATE_API_KEY": "${TRANSLATE_API_KEY}",
        "FASTMCP_LOG_LEVEL": "INFO"
      },
      "disabled": false,
      "autoApprove": ["translate_text", "detect_language"]
    },
    "location-services": {
      "command": "uvx",
      "args": ["gramai-location-mcp@latest"],
      "env": {
        "MAPS_API_KEY": "${MAPS_API_KEY}",
        "FASTMCP_LOG_LEVEL": "INFO"
      },
      "disabled": false,
      "autoApprove": ["geocode_address", "find_nearby"]
    }
  }
}
```

### MCP Tool Definitions

#### Government Schemes MCP Tools
- `get_schemes(location, category, eligibility_criteria)` - Retrieve applicable government schemes
- `search_schemes(query, filters)` - Search schemes by keywords and filters
- `get_eligibility(scheme_id, user_profile)` - Check eligibility for specific scheme
- `get_application_process(scheme_id)` - Get step-by-step application process
- `get_required_documents(scheme_id)` - List required documents for application

#### Healthcare MCP Tools
- `find_facilities(location, facility_type, services)` - Find nearby healthcare facilities
- `get_emergency_contacts(location)` - Get emergency contact numbers for area
- `get_health_info(condition, age_group)` - Get health information with disclaimers
- `find_specialists(location, specialty)` - Find specialist doctors in area
- `get_vaccination_schedule(age)` - Get age-appropriate vaccination schedule

#### Education MCP Tools
- `search_schools(location, level, criteria)` - Find schools matching criteria
- `find_scholarships(profile, education_level)` - Find applicable scholarships
- `get_admission_process(institution_id)` - Get admission procedures
- `search_skill_programs(location, skills)` - Find skill development programs
- `get_course_details(course_id)` - Get detailed course information

#### Agriculture MCP Tools
- `get_weather(location, forecast_days)` - Get weather forecast for farming
- `get_crop_info(crop_type, season, location)` - Get crop cultivation guidance
- `get_market_prices(crop, market, date_range)` - Get current market prices
- `get_pest_management(crop, pest_type)` - Get pest management advice
- `get_seasonal_calendar(location, crop)` - Get seasonal farming calendar

#### Translation MCP Tools
- `translate_text(text, source_lang, target_lang)` - Translate text between languages
- `detect_language(text)` - Detect the language of input text
- `get_supported_languages()` - List supported languages
- `batch_translate(texts, source_lang, target_lang)` - Translate multiple texts

#### Location MCP Tools
- `geocode_address(address)` - Convert address to coordinates
- `reverse_geocode(latitude, longitude)` - Convert coordinates to address
- `find_nearby(location, category, radius)` - Find nearby points of interest
- `get_administrative_info(location)` - Get administrative division info

## Component Interaction Flow

```mermaid
sequenceDiagram
    participant User
    participant VoiceInterface
    participant SpeechRecognition
    participant LanguageProcessor
    participant PersonalizationEngine
    participant ContentManager
    participant MCPClient
    participant MCPServers
    participant OfflineStorage
    participant SyncEngine
    participant Backend
    
    User->>VoiceInterface: Voice Query (Kannada/Tulu)
    VoiceInterface->>SpeechRecognition: Audio Buffer
    SpeechRecognition->>LanguageProcessor: Recognized Text
    LanguageProcessor->>PersonalizationEngine: Query Intent + Entities
    PersonalizationEngine->>ContentManager: Personalized Query
    
    alt Online Mode
        ContentManager->>MCPClient: Request External Data
        MCPClient->>MCPServers: MCP Protocol Request
        MCPServers->>MCPClient: Real-time Data
        MCPClient->>ContentManager: Processed Response
    else Offline Mode
        ContentManager->>OfflineStorage: Local Content Search
        OfflineStorage->>ContentManager: Cached Content
    end
    
    ContentManager->>PersonalizationEngine: Filtered Results
    PersonalizationEngine->>VoiceInterface: Personalized Response
    VoiceInterface->>User: Voice Response
    
    Note over SyncEngine: Background Process
    SyncEngine->>Backend: Sync Request (when online)
    Backend->>SyncEngine: Updated Content
    SyncEngine->>OfflineStorage: Store New Content
    SyncEngine->>MCPClient: Update MCP Cache
```