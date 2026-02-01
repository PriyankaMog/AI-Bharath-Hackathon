/**
 * Language Processor Implementation
 * Handles natural language understanding, intent extraction, and entity recognition
 */
import { LanguageProcessor as ILanguageProcessor } from '../../interfaces/language';
import { Language } from '../../types/enums';
import { Entity, QueryIntent, IntentClassification } from '../../types/core';
export declare class LanguageProcessor implements ILanguageProcessor {
    private languageModels;
    private intentClassifiers;
    private entityExtractors;
    private isInitialized;
    constructor();
    /**
     * Initialize the language processor with all language models
     */
    initialize(): Promise<void>;
    /**
     * Process a natural language query and extract intent with entities
     */
    processQuery(text: string, language: Language): Promise<QueryIntent>;
    /**
     * Extract entities from text
     */
    extractEntities(text: string): Promise<Entity[]>;
    /**
     * Classify the intent of the text
     */
    classifyIntent(text: string): Promise<IntentClassification>;
    private loadLanguageModel;
    private createLanguageModel;
    private createIntentClassifier;
    private createEntityExtractor;
    private getLanguageVocabulary;
    private getStopWords;
    private getSynonyms;
    private getGrammarRules;
    private getIntentPatterns;
    private getEntityPatterns;
    private getIntentRules;
    private normalizeText;
    private extractLocationEntities;
    private extractSchemeEntities;
    private extractHealthEntities;
    private extractEducationEntities;
    private extractAgricultureEntities;
    private extractDateTimeEntities;
    private extractNumericEntities;
    private deduplicateEntities;
    private calculateOverallConfidence;
}
//# sourceMappingURL=LanguageProcessor.d.ts.map