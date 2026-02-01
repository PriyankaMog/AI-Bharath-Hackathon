# GramAI Civic Assistant - MCP Server Architecture

## Main System Architecture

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
    
    %% Styling
    classDef mobile fill:#e3f2fd,stroke:#1976d2,stroke-width:2px
    classDef backend fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef storage fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    classDef mcp fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    
    class UI,TTS,ASR,LP,PE,CM,MCP_CLIENT,MCP_ROUTER mobile
    class GW,AUTH,CMS,ML,SYNC,MCP_GATEWAY backend
    class OS,CDB,UDB,CACHE storage
    class GOV_MCP,HEALTH_MCP,EDU_MCP,AGRI_MCP,POLICY_MCP,FORMS_MCP,MEDICAL_MCP,EMERGENCY_MCP,SCHOLAR_MCP,SKILL_MCP,WEATHER_MCP,MARKET_MCP,TRANSLATE_MCP,LOCATION_MCP,ANALYTICS_MCP mcp
```

## Architecture Overview

The GramAI Civic Assistant uses a distributed MCP (Model Context Protocol) server architecture to provide real-time civic information services while maintaining offline-first capabilities for rural communities.

### Key Components

#### Mobile Device (Offline-First)
- **Voice Interface**: Handles audio input/output in Kannada, Tulu, and English
- **Speech Recognition**: Local speech-to-text processing
- **Language Processor**: Natural language understanding and intent extraction
- **Personalization Engine**: User profile management and content customization
- **Content Manager**: Centralized content handling and filtering
- **Offline Storage**: Local data storage with encryption
- **MCP Client**: Protocol handler for MCP server communication

#### MCP Server Ecosystem
- **Government Servers**: Schemes, policies, and application forms
- **Healthcare Servers**: Facilities, medical info, and emergency services
- **Education Servers**: Institutions, scholarships, and skill development
- **Agriculture Servers**: Crop info, weather data, and market prices
- **Utility Servers**: Translation, location services, and analytics

#### Backend Services
- **API Gateway**: Request routing and load balancing
- **Authentication**: User and MCP server authentication
- **Content Management**: Content versioning and updates
- **Sync Service**: Data synchronization between local and remote storage

### Data Flow

1. **User Input**: Voice query in local language
2. **Processing**: Speech recognition → Language processing → Intent extraction
3. **Content Retrieval**: 
   - Online: MCP servers provide real-time data
   - Offline: Local storage serves cached content
4. **Personalization**: Content filtered based on user profile
5. **Response**: Synthesized voice output in user's language

### MCP Server Benefits

- **Real-time Data**: Live government schemes, weather, market prices
- **Specialized Services**: Domain-specific servers for each information category
- **Scalability**: Independent scaling of each MCP server
- **Reliability**: Fallback to cached data when servers unavailable
- **Security**: Authenticated and rate-limited access
- **Multi-language**: Translation services for local languages

This architecture ensures reliable civic information access for rural communities while leveraging modern MCP server capabilities for real-time data integration.