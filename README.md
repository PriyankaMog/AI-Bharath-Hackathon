# GramAI Civic Assistant

A voice-first civic assistant designed for rural communities in India, supporting local languages like Kannada and Tulu with offline-first capabilities.

## Features

- **Multi-language Support**: Voice interaction in Kannada, Tulu, and English
- **Offline-First**: Works without internet connectivity with periodic sync
- **Civic Information**: Government schemes, healthcare, education, and agriculture information
- **Personalized Responses**: Location and occupation-based content customization
- **Analytics Dashboard**: Usage insights for policymakers

## Project Structure

```
src/
├── types/           # Core data types and enumerations
├── interfaces/      # Component interface definitions
├── __tests__/       # Test files
└── index.ts         # Main entry point
```

## Development Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run tests:
   ```bash
   npm test
   ```

3. Build the project:
   ```bash
   npm run build
   ```

4. Run in development mode:
   ```bash
   npm run dev
   ```

## Testing

The project uses Jest for unit testing and fast-check for property-based testing. Tests are located in the `src/__tests__/` directory.

- Run tests: `npm test`
- Run tests in watch mode: `npm run test:watch`
- Generate coverage report: `npm run test:coverage`

## Architecture

The system follows an offline-first architecture with the following main components:

- **Voice Interface**: Audio capture and speech synthesis
- **Speech Recognition**: Multi-language speech-to-text conversion
- **Language Processor**: Natural language understanding
- **Content Manager**: Civic information storage and retrieval
- **Personalization Engine**: User profiling and content customization
- **Offline Storage**: Local data management
- **Sync Engine**: Data synchronization with remote servers
- **Analytics Dashboard**: Usage analytics and reporting

## License

MIT License