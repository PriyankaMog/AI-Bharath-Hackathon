/**
 * Language Processing Component Interfaces
 * Handles natural language understanding and query processing
 */
import { Language } from '../types/enums';
import { Entity, QueryIntent, IntentClassification } from '../types/core';
export interface LanguageProcessor {
    processQuery(text: string, language: Language): Promise<QueryIntent>;
    extractEntities(text: string): Promise<Entity[]>;
    classifyIntent(text: string): Promise<IntentClassification>;
}
//# sourceMappingURL=language.d.ts.map