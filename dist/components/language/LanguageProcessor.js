"use strict";
/**
 * Language Processor Implementation
 * Handles natural language understanding, intent extraction, and entity recognition
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.LanguageProcessor = void 0;
const enums_1 = require("../../types/enums");
class LanguageProcessor {
    constructor() {
        this.languageModels = new Map();
        this.intentClassifiers = new Map();
        this.entityExtractors = new Map();
        this.isInitialized = false;
        // Initialize with default configuration
    }
    /**
     * Initialize the language processor with all language models
     */
    async initialize() {
        if (this.isInitialized)
            return;
        try {
            // Load language models for all supported languages
            await Promise.all([
                this.loadLanguageModel(enums_1.Language.ENGLISH),
                this.loadLanguageModel(enums_1.Language.KANNADA),
                this.loadLanguageModel(enums_1.Language.TULU)
            ]);
            this.isInitialized = true;
        }
        catch (error) {
            throw new Error(`Failed to initialize language processor: ${error}`);
        }
    }
    /**
     * Process a natural language query and extract intent with entities
     */
    async processQuery(text, language) {
        if (!this.isInitialized) {
            await this.initialize();
        }
        try {
            // Ensure language model is loaded
            if (!this.languageModels.has(language)) {
                await this.loadLanguageModel(language);
            }
            // Clean and normalize the input text
            const normalizedText = this.normalizeText(text, language);
            // Extract entities from the text
            const entities = await this.extractEntities(normalizedText);
            // Classify the intent
            const intentClassification = await this.classifyIntent(normalizedText);
            // Combine results into QueryIntent
            const queryIntent = {
                intent: intentClassification.intent,
                entities,
                confidence: this.calculateOverallConfidence(intentClassification, entities),
                category: intentClassification.category
            };
            return queryIntent;
        }
        catch (error) {
            // Return fallback intent with low confidence
            return {
                intent: 'unknown',
                entities: [],
                confidence: 0,
                category: enums_1.InformationCategory.GOVERNMENT_SCHEMES
            };
        }
    }
    /**
     * Extract entities from text
     */
    async extractEntities(text) {
        if (!this.isInitialized) {
            await this.initialize();
        }
        try {
            const entities = [];
            // Extract different types of entities
            const locationEntities = this.extractLocationEntities(text);
            const schemeEntities = this.extractSchemeEntities(text);
            const healthEntities = this.extractHealthEntities(text);
            const educationEntities = this.extractEducationEntities(text);
            const agricultureEntities = this.extractAgricultureEntities(text);
            const dateTimeEntities = this.extractDateTimeEntities(text);
            const numericEntities = this.extractNumericEntities(text);
            entities.push(...locationEntities);
            entities.push(...schemeEntities);
            entities.push(...healthEntities);
            entities.push(...educationEntities);
            entities.push(...agricultureEntities);
            entities.push(...dateTimeEntities);
            entities.push(...numericEntities);
            // Sort by confidence and remove duplicates
            return this.deduplicateEntities(entities)
                .sort((a, b) => b.confidence - a.confidence);
        }
        catch (error) {
            console.warn('Entity extraction failed:', error);
            return [];
        }
    }
    /**
     * Classify the intent of the text
     */
    async classifyIntent(text) {
        if (!this.isInitialized) {
            await this.initialize();
        }
        try {
            const normalizedText = text.toLowerCase();
            // Rule-based intent classification with priority order
            const intentRules = this.getIntentRules();
            // Sort rules by confidence (higher confidence first)
            const sortedRules = intentRules.sort((a, b) => b.confidence - a.confidence);
            for (const rule of sortedRules) {
                // Check if any pattern matches
                const hasMatch = rule.patterns.some(pattern => {
                    // For multi-word patterns, check if all words are present
                    if (pattern.includes(' ')) {
                        const patternWords = pattern.toLowerCase().split(' ');
                        return patternWords.every(word => normalizedText.includes(word));
                    }
                    // For single word patterns, check direct inclusion
                    return normalizedText.includes(pattern.toLowerCase());
                });
                if (hasMatch) {
                    return {
                        intent: rule.intent,
                        confidence: rule.confidence,
                        category: rule.category
                    };
                }
            }
            // Fallback to general information intent
            return {
                intent: 'general_information',
                confidence: 0.5,
                category: enums_1.InformationCategory.GOVERNMENT_SCHEMES
            };
        }
        catch (error) {
            return {
                intent: 'unknown',
                confidence: 0,
                category: enums_1.InformationCategory.GOVERNMENT_SCHEMES
            };
        }
    }
    // Private helper methods
    async loadLanguageModel(language) {
        if (this.languageModels.has(language)) {
            return; // Already loaded
        }
        try {
            const model = await this.createLanguageModel(language);
            const classifier = await this.createIntentClassifier(language);
            const extractor = await this.createEntityExtractor(language);
            this.languageModels.set(language, model);
            this.intentClassifiers.set(language, classifier);
            this.entityExtractors.set(language, extractor);
        }
        catch (error) {
            throw new Error(`Failed to load language model for ${language}: ${error}`);
        }
    }
    async createLanguageModel(language) {
        // Simulate model loading time
        await new Promise(resolve => setTimeout(resolve, 100));
        return {
            language,
            vocabulary: this.getLanguageVocabulary(language),
            stopWords: this.getStopWords(language),
            synonyms: this.getSynonyms(language),
            grammarRules: this.getGrammarRules(language),
            version: '1.0.0',
            lastUpdated: new Date()
        };
    }
    async createIntentClassifier(language) {
        return {
            language,
            intents: this.getIntentPatterns(language),
            confidence: 0.85
        };
    }
    async createEntityExtractor(language) {
        return {
            language,
            entityPatterns: this.getEntityPatterns(language),
            confidence: 0.8
        };
    }
    getLanguageVocabulary(language) {
        const vocabularies = {
            [enums_1.Language.ENGLISH]: [
                // Government schemes
                'scheme', 'government', 'benefit', 'subsidy', 'loan', 'grant',
                'application', 'eligibility', 'documents', 'deadline', 'apply',
                // Healthcare
                'health', 'hospital', 'doctor', 'medicine', 'treatment', 'clinic',
                'vaccination', 'emergency', 'ambulance', 'pharmacy',
                // Education
                'school', 'college', 'education', 'scholarship', 'admission',
                'course', 'degree', 'certificate', 'training', 'skill',
                // Agriculture
                'farming', 'crop', 'seed', 'fertilizer', 'irrigation', 'harvest',
                'pest', 'weather', 'market', 'price', 'cultivation'
            ],
            [enums_1.Language.KANNADA]: [
                // Government schemes
                'ಯೋಜನೆ', 'ಸರ್ಕಾರ', 'ಪ್ರಯೋಜನ', 'ಸಬ್ಸಿಡಿ', 'ಸಾಲ', 'ಅನುದಾನ',
                'ಅರ್ಜಿ', 'ಅರ್ಹತೆ', 'ದಾಖಲೆಗಳು', 'ಕೊನೆಯ ದಿನಾಂಕ', 'ಅರ್ಜಿ ಸಲ್ಲಿಸು',
                // Healthcare
                'ಆರೋಗ್ಯ', 'ಆಸ್ಪತ್ರೆ', 'ವೈದ್ಯ', 'ಔಷಧ', 'ಚಿಕಿತ್ಸೆ', 'ಚಿಕಿತ್ಸಾಲಯ',
                'ಲಸಿಕೆ', 'ತುರ್ತು', 'ಆಂಬುಲೆನ್ಸ್', 'ಔಷಧಾಲಯ',
                // Education
                'ಶಾಲೆ', 'ಕಾಲೇಜು', 'ಶಿಕ್ಷಣ', 'ವಿದ್ಯಾರ್ಥಿವೇತನ', 'ಪ್ರವೇಶ',
                'ಕೋರ್ಸ್', 'ಪದವಿ', 'ಪ್ರಮಾಣಪತ್ರ', 'ತರಬೇತಿ', 'ಕೌಶಲ್ಯ',
                // Agriculture
                'ಕೃಷಿ', 'ಬೆಳೆ', 'ಬೀಜ', 'ರಸಗೊಬ್ಬರ', 'ನೀರಾವರಿ', 'ಸುಗ್ಗಿ',
                'ಕೀಟ', 'ಹವಾಮಾನ', 'ಮಾರುಕಟ್ಟೆ', 'ಬೆಲೆ', 'ಕೃಷಿ'
            ],
            [enums_1.Language.TULU]: [
                // Government schemes
                'ಯೋಜನೆ', 'ಸರ್ಕಾರ್', 'ಪ್ರಯೋಜನೊ', 'ಸಬ್ಸಿಡಿ', 'ಸಾಲೊ', 'ಅನುದಾನೊ',
                'ಅರ್ಜಿ', 'ಅರ್ಹತೆ', 'ದಾಖಲೆಲು', 'ಕಡೆತ್ತ್ ದಿನೊ', 'ಅರ್ಜಿ ಕೊರ್',
                // Healthcare
                'ಆರೋಗ್ಯೊ', 'ಆಸ್ಪತ್ರೆ', 'ವೈದ್ಯೊ', 'ಔಷಧೊ', 'ಚಿಕಿತ್ಸೆ', 'ಚಿಕಿತ್ಸಾಲಯೊ',
                'ಲಸಿಕೆ', 'ತುರ್ತು', 'ಆಂಬುಲೆನ್ಸ್', 'ಔಷಧಾಲಯೊ',
                // Education
                'ಶಾಲೆ', 'ಕಾಲೇಜ್', 'ಶಿಕ್ಷಣೊ', 'ವಿದ್ಯಾರ್ಥಿವೇತನೊ', 'ಪ್ರವೇಶೊ',
                'ಕೋರ್ಸ್', 'ಪದವಿ', 'ಪ್ರಮಾಣಪತ್ರೊ', 'ತರಬೇತಿ', 'ಕೌಶಲ್ಯೊ',
                // Agriculture
                'ಕೃಷಿ', 'ಬೆಳೆ', 'ಬೀಜೊ', 'ರಸಗೊಬ್ಬರೊ', 'ನೀರಾವರಿ', 'ಸುಗ್ಗಿ',
                'ಕೀಟೊ', 'ಹವಾಮಾನೊ', 'ಮಾರುಕಟ್ಟೆ', 'ಬೆಲೆ', 'ಕೃಷಿ'
            ]
        };
        return vocabularies[language] || vocabularies[enums_1.Language.ENGLISH];
    }
    getStopWords(language) {
        const stopWords = {
            [enums_1.Language.ENGLISH]: [
                'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
                'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
                'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
                'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those'
            ],
            [enums_1.Language.KANNADA]: [
                'ಮತ್ತು', 'ಅಥವಾ', 'ಆದರೆ', 'ನಲ್ಲಿ', 'ಮೇಲೆ', 'ಗೆ', 'ಇಂದ', 'ಸಂಗ',
                'ಇದು', 'ಅದು', 'ಇವು', 'ಅವು', 'ಈ', 'ಆ', 'ಯಾವ', 'ಎಲ್ಲಿ', 'ಯಾಕೆ',
                'ಹೇಗೆ', 'ಯಾವಾಗ', 'ಎಷ್ಟು', 'ಇದೆ', 'ಇಲ್ಲ', 'ಆಗಿದೆ', 'ಆಗುತ್ತದೆ'
            ],
            [enums_1.Language.TULU]: [
                'ಮತ್ತ್', 'ಅತ್ವಾ', 'ಆದಿನ್', 'ಡ್', 'ಮಿತ್ತ್', 'ಗ್', 'ಇಂಚ್', 'ಸಂಗ್',
                'ಇದ್', 'ಅದ್', 'ಇವ್', 'ಅವ್', 'ಈ', 'ಆ', 'ಯಾವ್', 'ಎಲ್ಲೆ', 'ಯಾಕ್',
                'ಎಂಚ್', 'ಯಾವೊ', 'ಎಷ್ಟ್', 'ಉಂಡು', 'ಇಜ್ಜಿ', 'ಆತ್ಂಡ್', 'ಆವೊಂದು'
            ]
        };
        return stopWords[language] || stopWords[enums_1.Language.ENGLISH];
    }
    getSynonyms(language) {
        const synonymMaps = {
            [enums_1.Language.ENGLISH]: new Map([
                ['scheme', ['program', 'plan', 'initiative', 'project']],
                ['benefit', ['advantage', 'help', 'assistance', 'support']],
                ['hospital', ['clinic', 'medical center', 'health facility']],
                ['school', ['college', 'institution', 'academy', 'university']],
                ['farming', ['agriculture', 'cultivation', 'crop growing']]
            ]),
            [enums_1.Language.KANNADA]: new Map([
                ['ಯೋಜನೆ', ['ಕಾರ್ಯಕ್ರಮ', 'ಯೋಜನೆ', 'ಪ್ರಕಲ್ಪ']],
                ['ಆಸ್ಪತ್ರೆ', ['ಚಿಕಿತ್ಸಾಲಯ', 'ಆರೋಗ್ಯ ಕೇಂದ್ರ']],
                ['ಶಾಲೆ', ['ಕಾಲೇಜು', 'ವಿದ್ಯಾಸಂಸ್ಥೆ', 'ವಿಶ್ವವಿದ್ಯಾಲಯ']],
                ['ಕೃಷಿ', ['ಬೆಳೆ', 'ಕೃಷಿಕಾರ್ಯ', 'ಬೆಳೆಗಾರಿಕೆ']]
            ]),
            [enums_1.Language.TULU]: new Map([
                ['ಯೋಜನೆ', ['ಕಾರ್ಯಕ್ರಮೊ', 'ಯೋಜನೆ', 'ಪ್ರಕಲ್ಪೊ']],
                ['ಆಸ್ಪತ್ರೆ', ['ಚಿಕಿತ್ಸಾಲಯೊ', 'ಆರೋಗ್ಯ ಕೇಂದ್ರೊ']],
                ['ಶಾಲೆ', ['ಕಾಲೇಜ್', 'ವಿದ್ಯಾಸಂಸ್ಥೆ', 'ವಿಶ್ವವಿದ್ಯಾಲಯೊ']],
                ['ಕೃಷಿ', ['ಬೆಳೆ', 'ಕೃಷಿಕಾರ್ಯೊ', 'ಬೆಳೆಗಾರಿಕೆ']]
            ])
        };
        return synonymMaps[language] || synonymMaps[enums_1.Language.ENGLISH];
    }
    getGrammarRules(language) {
        // Simplified grammar rules for each language
        const grammarRules = {
            [enums_1.Language.ENGLISH]: [
                { pattern: /^(what|how|where|when|why)\s+/i, type: 'question' },
                { pattern: /\b(need|want|require|looking for)\b/i, type: 'request' },
                { pattern: /\b(tell me|show me|give me)\b/i, type: 'command' }
            ],
            [enums_1.Language.KANNADA]: [
                { pattern: /^(ಏನು|ಹೇಗೆ|ಎಲ್ಲಿ|ಯಾವಾಗ|ಯಾಕೆ)\s+/i, type: 'question' },
                { pattern: /\b(ಬೇಕು|ಬಯಸುತ್ತೇನೆ|ಅಗತ್ಯ|ಹುಡುಕುತ್ತಿದ್ದೇನೆ)\b/i, type: 'request' },
                { pattern: /\b(ಹೇಳಿ|ತೋರಿಸಿ|ಕೊಡಿ)\b/i, type: 'command' }
            ],
            [enums_1.Language.TULU]: [
                { pattern: /^(ಏನ್|ಎಂಚ್|ಎಲ್ಲೆ|ಯಾವೊ|ಯಾಕ್)\s+/i, type: 'question' },
                { pattern: /\b(ಬೇಕ್|ಬಯ್ಸುಂಡು|ಅಗತ್ಯೊ|ನಾಡ್ತಿನಾ)\b/i, type: 'request' },
                { pattern: /\b(ಪಣ್|ತೋಜಾವ್|ಕೊರ್)\b/i, type: 'command' }
            ]
        };
        return grammarRules[language] || grammarRules[enums_1.Language.ENGLISH];
    }
    getIntentPatterns(language) {
        return [
            // Government schemes
            {
                intent: 'scheme_inquiry',
                patterns: ['scheme', 'benefit', 'subsidy', 'government program', 'ಯೋಜನೆ', 'ಸಬ್ಸಿಡಿ'],
                category: enums_1.InformationCategory.GOVERNMENT_SCHEMES,
                confidence: 0.9
            },
            // Healthcare
            {
                intent: 'health_inquiry',
                patterns: ['health', 'hospital', 'doctor', 'medicine', 'ಆರೋಗ್ಯ', 'ಆಸ್ಪತ್ರೆ', 'ವೈದ್ಯ'],
                category: enums_1.InformationCategory.HEALTHCARE,
                confidence: 0.9
            },
            // Education
            {
                intent: 'education_inquiry',
                patterns: ['school', 'college', 'education', 'scholarship', 'ಶಾಲೆ', 'ಶಿಕ್ಷಣ', 'ವಿದ್ಯಾರ್ಥಿವೇತನ'],
                category: enums_1.InformationCategory.EDUCATION,
                confidence: 0.9
            },
            // Agriculture
            {
                intent: 'agriculture_inquiry',
                patterns: ['farming', 'crop', 'agriculture', 'cultivation', 'ಕೃಷಿ', 'ಬೆಳೆ', 'ಕೃಷಿಕಾರ್ಯ'],
                category: enums_1.InformationCategory.AGRICULTURE,
                confidence: 0.9
            }
        ];
    }
    getEntityPatterns(language) {
        return [
            // Location entities
            {
                type: enums_1.EntityType.LOCATION,
                patterns: [
                    /\b(karnataka|bengaluru|mysuru|mangaluru|hubli|dharwad)\b/i,
                    /\b(ಕರ್ನಾಟಕ|ಬೆಂಗಳೂರು|ಮೈಸೂರು|ಮಂಗಳೂರು|ಹುಬ್ಳಿ|ಧಾರವಾಡ)\b/i
                ],
                confidence: 0.8
            },
            // Scheme entities
            {
                type: enums_1.EntityType.SCHEME_NAME,
                patterns: [
                    /\b(pm kisan|pradhan mantri|jan aushadhi|ayushman bharat)\b/i,
                    /\b(ಪಿಎಂ ಕಿಸಾನ್|ಪ್ರಧಾನ ಮಂತ್ರಿ|ಜನ ಔಷಧಿ|ಆಯುಷ್ಮಾನ್ ಭಾರತ)\b/i
                ],
                confidence: 0.9
            },
            // Health entities
            {
                type: enums_1.EntityType.HEALTH_CONDITION,
                patterns: [
                    /\b(fever|cold|cough|diabetes|hypertension|covid)\b/i,
                    /\b(ಜ್ವರ|ಶೀತ|ಕೆಮ್ಮು|ಮಧುಮೇಹ|ಅಧಿಕ ರಕ್ತದೊತ್ತಡ|ಕೋವಿಡ್)\b/i
                ],
                confidence: 0.8
            },
            // Education entities
            {
                type: enums_1.EntityType.EDUCATION_LEVEL,
                patterns: [
                    /\b(primary|secondary|graduation|post graduation|diploma)\b/i,
                    /\b(ಪ್ರಾಥಮಿಕ|ಮಾಧ್ಯಮಿಕ|ಪದವಿ|ಸ್ನಾತಕೋತ್ತರ|ಡಿಪ್ಲೋಮಾ)\b/i
                ],
                confidence: 0.8
            },
            // Agriculture entities
            {
                type: enums_1.EntityType.CROP_TYPE,
                patterns: [
                    /\b(rice|wheat|sugarcane|cotton|maize|ragi|jowar)\b/i,
                    /\b(ಅಕ್ಕಿ|ಗೋಧಿ|ಕಬ್ಬು|ಹತ್ತಿ|ಜೋಳ|ರಾಗಿ|ಜೋಳ)\b/i
                ],
                confidence: 0.8
            }
        ];
    }
    getIntentRules() {
        return [
            // Health-related intents (higher priority)
            {
                intent: 'health_inquiry',
                patterns: ['health', 'hospital', 'doctor', 'medicine', 'treatment', 'clinic', 'medical', 'ಆರೋಗ್ಯ', 'ಆಸ್ಪತ್ರೆ', 'ವೈದ್ಯ', 'ಔಷಧ', 'ಚಿಕಿತ್ಸೆ'],
                category: enums_1.InformationCategory.HEALTHCARE,
                confidence: 0.95
            },
            // Education-related intents
            {
                intent: 'education_inquiry',
                patterns: ['school', 'college', 'education', 'scholarship', 'admission', 'course', 'degree', 'ಶಾಲೆ', 'ಶಿಕ್ಷಣ', 'ವಿದ್ಯಾರ್ಥಿವೇತನ', 'ಪ್ರವೇಶ'],
                category: enums_1.InformationCategory.EDUCATION,
                confidence: 0.95
            },
            // Agriculture-related intents
            {
                intent: 'agriculture_inquiry',
                patterns: ['farming', 'crop', 'agriculture', 'cultivation', 'pest', 'weather', 'harvest', 'ಕೃಷಿ', 'ಬೆಳೆ', 'ಕೃಷಿಕಾರ್ಯ', 'ಬೆಳೆಗಾರಿಕೆ'],
                category: enums_1.InformationCategory.AGRICULTURE,
                confidence: 0.95
            },
            // Application help (specific patterns)
            {
                intent: 'application_help',
                patterns: ['how to apply', 'application process', 'apply for', 'application form', 'ಅರ್ಜಿ ಹೇಗೆ', 'ಅರ್ಜಿ ಸಲ್ಲಿಸು', 'ಅರ್ಜಿ ಪ್ರಕ್ರಿಯೆ'],
                category: enums_1.InformationCategory.GOVERNMENT_SCHEMES,
                confidence: 0.9
            },
            // Eligibility check (specific patterns)
            {
                intent: 'eligibility_check',
                patterns: ['am i eligible', 'eligibility criteria', 'qualify for', 'eligible for', 'ಅರ್ಹತೆ ಮಾನದಂಡ', 'ಅರ್ಹನಾಗಿದ್ದೇನೆ', 'ಅರ್ಹತೆ ಇದೆಯೇ'],
                category: enums_1.InformationCategory.GOVERNMENT_SCHEMES,
                confidence: 0.9
            },
            // General scheme inquiry (lower priority, more general patterns)
            {
                intent: 'scheme_inquiry',
                patterns: ['scheme', 'benefit', 'subsidy', 'government program', 'ಯೋಜನೆ', 'ಪ್ರಯೋಜನ', 'ಸಬ್ಸಿಡಿ', 'ಸರ್ಕಾರಿ ಕಾರ್ಯಕ್ರಮ'],
                category: enums_1.InformationCategory.GOVERNMENT_SCHEMES,
                confidence: 0.85
            }
        ];
    }
    normalizeText(text, language) {
        // Basic text normalization
        let normalized = text.toLowerCase().trim();
        // Remove extra whitespace
        normalized = normalized.replace(/\s+/g, ' ');
        // Remove punctuation (but keep language-specific characters)
        if (language === enums_1.Language.ENGLISH) {
            normalized = normalized.replace(/[^\w\s]/g, ' ');
        }
        return normalized;
    }
    extractLocationEntities(text) {
        const entities = [];
        // Simple, more reliable patterns
        const locationWords = [
            'bengaluru', 'bangalore', 'karnataka', 'mysuru', 'mysore',
            'mangaluru', 'mangalore', 'hubli', 'dharwad', 'belagavi',
            'tumkur', 'shimoga', 'davangere', 'ballari', 'bidar'
        ];
        const lowerText = text.toLowerCase();
        for (const location of locationWords) {
            if (lowerText.includes(location)) {
                // Find the actual case-preserved match in original text
                const regex = new RegExp(`\\b${location}\\b`, 'gi');
                const matches = text.match(regex);
                if (matches) {
                    matches.forEach(match => {
                        entities.push({
                            type: enums_1.EntityType.LOCATION,
                            value: match,
                            confidence: 0.8
                        });
                    });
                }
            }
        }
        return entities;
    }
    extractSchemeEntities(text) {
        const entities = [];
        const schemeWords = [
            'pm kisan', 'pradhan mantri', 'jan aushadhi', 'ayushman bharat',
            'pmay', 'pmjay', 'mudra', 'kisan credit card', 'crop insurance'
        ];
        const lowerText = text.toLowerCase();
        for (const scheme of schemeWords) {
            if (lowerText.includes(scheme)) {
                const regex = new RegExp(`\\b${scheme.replace(/\s+/g, '\\s+')}\\b`, 'gi');
                const matches = text.match(regex);
                if (matches) {
                    matches.forEach(match => {
                        entities.push({
                            type: enums_1.EntityType.SCHEME_NAME,
                            value: match,
                            confidence: 0.9
                        });
                    });
                }
            }
        }
        return entities;
    }
    extractHealthEntities(text) {
        const entities = [];
        const healthWords = [
            'fever', 'cold', 'cough', 'headache', 'diabetes', 'hypertension',
            'blood pressure', 'covid', 'corona', 'flu', 'asthma', 'heart disease'
        ];
        const lowerText = text.toLowerCase();
        for (const condition of healthWords) {
            if (lowerText.includes(condition)) {
                const regex = new RegExp(`\\b${condition.replace(/\s+/g, '\\s+')}\\b`, 'gi');
                const matches = text.match(regex);
                if (matches) {
                    matches.forEach(match => {
                        entities.push({
                            type: enums_1.EntityType.HEALTH_CONDITION,
                            value: match,
                            confidence: 0.8
                        });
                    });
                }
            }
        }
        return entities;
    }
    extractEducationEntities(text) {
        const entities = [];
        const educationWords = [
            'primary', 'secondary', 'graduation', 'undergraduate', 'postgraduate',
            'masters', 'diploma', 'certificate', 'degree', 'bachelor'
        ];
        const lowerText = text.toLowerCase();
        for (const level of educationWords) {
            if (lowerText.includes(level)) {
                const regex = new RegExp(`\\b${level}\\b`, 'gi');
                const matches = text.match(regex);
                if (matches) {
                    matches.forEach(match => {
                        entities.push({
                            type: enums_1.EntityType.EDUCATION_LEVEL,
                            value: match,
                            confidence: 0.8
                        });
                    });
                }
            }
        }
        return entities;
    }
    extractAgricultureEntities(text) {
        const entities = [];
        const cropWords = [
            'rice', 'wheat', 'sugarcane', 'cotton', 'maize', 'corn',
            'ragi', 'jowar', 'bajra', 'groundnut', 'sunflower', 'soybean'
        ];
        const lowerText = text.toLowerCase();
        for (const crop of cropWords) {
            if (lowerText.includes(crop)) {
                const regex = new RegExp(`\\b${crop}\\b`, 'gi');
                const matches = text.match(regex);
                if (matches) {
                    matches.forEach(match => {
                        entities.push({
                            type: enums_1.EntityType.CROP_TYPE,
                            value: match,
                            confidence: 0.8
                        });
                    });
                }
            }
        }
        return entities;
    }
    extractDateTimeEntities(text) {
        const entities = [];
        // Simple date/time patterns
        const datePatterns = [
            /\b\d{1,2}\/\d{1,2}\/\d{4}\b/g, // MM/DD/YYYY
            /\b\d{1,2}-\d{1,2}-\d{4}\b/g, // MM-DD-YYYY
            /\b(today|tomorrow|yesterday)\b/gi,
            /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/gi
        ];
        for (const pattern of datePatterns) {
            const matches = text.match(pattern);
            if (matches) {
                matches.forEach(match => {
                    entities.push({
                        type: enums_1.EntityType.DATE,
                        value: match,
                        confidence: 0.7
                    });
                });
            }
        }
        return entities;
    }
    extractNumericEntities(text) {
        const entities = [];
        // Extract numbers and amounts with simpler patterns
        const amountWords = ['rupees', 'rupee', 'rs', '₹'];
        const lowerText = text.toLowerCase();
        // Look for number + currency patterns
        for (const currency of amountWords) {
            const pattern = new RegExp(`\\d+\\s*${currency}`, 'gi');
            const matches = text.match(pattern);
            if (matches) {
                matches.forEach(match => {
                    entities.push({
                        type: enums_1.EntityType.AMOUNT,
                        value: match.trim(),
                        confidence: 0.8
                    });
                });
            }
        }
        // Look for ₹ + number patterns
        const currencyFirstPattern = /₹\s*\d+/gi;
        const currencyFirstMatches = text.match(currencyFirstPattern);
        if (currencyFirstMatches) {
            currencyFirstMatches.forEach(match => {
                entities.push({
                    type: enums_1.EntityType.AMOUNT,
                    value: match.trim(),
                    confidence: 0.8
                });
            });
        }
        return entities;
    }
    deduplicateEntities(entities) {
        const seen = new Set();
        return entities.filter(entity => {
            const key = `${entity.type}:${entity.value.toLowerCase()}`;
            if (seen.has(key)) {
                return false;
            }
            seen.add(key);
            return true;
        });
    }
    calculateOverallConfidence(intentClassification, entities) {
        let confidence = intentClassification.confidence;
        // Boost confidence if we found relevant entities
        if (entities.length > 0) {
            const avgEntityConfidence = entities.reduce((sum, entity) => sum + entity.confidence, 0) / entities.length;
            confidence = Math.min(1.0, confidence + (avgEntityConfidence * 0.1));
        }
        return confidence;
    }
}
exports.LanguageProcessor = LanguageProcessor;
//# sourceMappingURL=LanguageProcessor.js.map