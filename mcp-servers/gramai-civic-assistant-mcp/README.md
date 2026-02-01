# GramAI Civic Assistant MCP Server

This MCP server provides civic information services for the GramAI Civic Assistant system, supporting government schemes, healthcare, education, and agriculture information for rural communities in India.

## Architecture Overview

The GramAI system uses multiple specialized MCP servers to provide real-time, authoritative data while maintaining offline-first capabilities.

## System Architecture Diagrams

### 1. High-Level System Architecture
![High-Level Architecture](./docs/diagrams/01-high-level-architecture.png)

### 2. MCP Server Architecture
![MCP Server Architecture](./docs/diagrams/02-mcp-server-architecture.png)

### 3. MCP Communication Flow
![MCP Communication Flow](./docs/diagrams/03-mcp-communication-flow.png)

## MCP Servers Overview

### Government Services MCP Servers
- **Government Schemes MCP**: Retrieves applicable government schemes based on user profile
- **Policy Documents MCP**: Provides access to policy documents and regulations
- **Application Forms MCP**: Generates and manages application forms

### Healthcare MCP Servers
- **Healthcare Facilities MCP**: Locates nearby healthcare facilities and services
- **Medical Information MCP**: Provides health information with safety disclaimers
- **Emergency Services MCP**: Manages emergency contacts and procedures

### Education MCP Servers
- **Educational Institutions MCP**: Information about schools and educational programs
- **Scholarships MCP**: Scholarship opportunities and eligibility matching
- **Skill Development MCP**: Skill development programs and training opportunities

### Agriculture MCP Servers
- **Crop Information MCP**: Crop cultivation guidance and best practices
- **Weather Data MCP**: Weather forecasts and agricultural advisories
- **Market Prices MCP**: Current market prices and trading information

### Utility MCP Servers
- **Translation MCP**: Multi-language translation (Kannada, Tulu, English)
- **Location Services MCP**: Geocoding and location-based services
- **Analytics MCP**: Usage analytics and community insights

## Installation

```bash
# Install using uvx (recommended)
uvx gramai-civic-assistant-mcp@latest

# Or install globally
pip install gramai-civic-assistant-mcp
```

## Configuration

Add to your MCP configuration file:

```json
{
  "mcpServers": {
    "gramai-civic-assistant": {
      "command": "uvx",
      "args": ["gramai-civic-assistant-mcp@latest"],
      "env": {
        "GOV_API_KEY": "${GOV_API_KEY}",
        "HEALTH_API_KEY": "${HEALTH_API_KEY}",
        "EDU_API_KEY": "${EDU_API_KEY}",
        "WEATHER_API_KEY": "${WEATHER_API_KEY}",
        "FASTMCP_LOG_LEVEL": "INFO"
      },
      "disabled": false,
      "autoApprove": [
        "get_schemes",
        "find_facilities", 
        "search_schools",
        "get_weather",
        "translate_text"
      ]
    }
  }
}
```

## Available Tools

### Government Schemes
- `get_schemes(location, category, eligibility_criteria)` - Get applicable schemes
- `search_schemes(query, filters)` - Search schemes by keywords
- `get_eligibility(scheme_id, user_profile)` - Check eligibility
- `get_application_process(scheme_id)` - Get application steps
- `get_required_documents(scheme_id)` - List required documents

### Healthcare
- `find_facilities(location, facility_type, services)` - Find healthcare facilities
- `get_emergency_contacts(location)` - Get emergency contacts
- `get_health_info(condition, age_group)` - Get health information
- `find_specialists(location, specialty)` - Find specialist doctors
- `get_vaccination_schedule(age)` - Get vaccination schedule

### Education
- `search_schools(location, level, criteria)` - Find schools
- `find_scholarships(profile, education_level)` - Find scholarships
- `get_admission_process(institution_id)` - Get admission procedures
- `search_skill_programs(location, skills)` - Find skill programs
- `get_course_details(course_id)` - Get course information

### Agriculture
- `get_weather(location, forecast_days)` - Get weather forecast
- `get_crop_info(crop_type, season, location)` - Get crop guidance
- `get_market_prices(crop, market, date_range)` - Get market prices
- `get_pest_management(crop, pest_type)` - Get pest management advice
- `get_seasonal_calendar(location, crop)` - Get farming calendar

### Translation & Location
- `translate_text(text, source_lang, target_lang)` - Translate text
- `detect_language(text)` - Detect language
- `geocode_address(address)` - Convert address to coordinates
- `find_nearby(location, category, radius)` - Find nearby POIs

## Features

- **Offline-First**: Cached responses for offline operation
- **Multi-Language**: Support for Kannada, Tulu, and English
- **Real-Time Data**: Live government, weather, and market data
- **Privacy-Focused**: Data anonymization and consent management
- **Low-Resource**: Optimized for devices with limited resources

## License

MIT License - See LICENSE file for details.

## Support

For support and documentation, visit: https://github.com/gramai/civic-assistant-mcp