/**
 * Speech Recognition Engine Implementation
 * Handles multi-language speech-to-text conversion with offline capabilities
 */
import { SpeechRecognition as ISpeechRecognition, RecognitionResult, AudioBuffer } from '../../interfaces/voice';
import { Language } from '../../types/enums';
export declare class SpeechRecognitionEngine implements ISpeechRecognition {
    private loadedModels;
    private isInitialized;
    private recognitionConfig;
    constructor(config?: Partial<RecognitionConfig>);
    /**
     * Initialize the speech recognition engine
     */
    initialize(): Promise<void>;
    /**
     * Recognize speech from audio buffer
     */
    recognize(audioData: AudioBuffer, language: Language): Promise<RecognitionResult>;
    /**
     * Load language model for specific language
     */
    loadLanguageModel(language: Language): Promise<void>;
    /**
     * Calibrate recognition for specific user voice patterns
     */
    calibrateForUser(userSamples: AudioBuffer[]): Promise<void>;
    /**
     * Get available languages
     */
    getAvailableLanguages(): Language[];
    /**
     * Check if language model is loaded
     */
    isLanguageModelLoaded(language: Language): boolean;
    /**
     * Get recognition statistics
     */
    getRecognitionStats(): RecognitionStats;
    private createLanguageModel;
    private getLanguageVocabulary;
    private getLanguagePhonemes;
    private getLanguageGrammar;
    private preprocessAudio;
    private applyNoiseReduction;
    private normalizeAudio;
    private extractAudioFeatures;
    private computeFrameFeatures;
    private computeEnergy;
    private computeZeroCrossingRate;
    private computeSpectralCentroid;
    private performRecognition;
    private generateMockRecognitionResults;
    private generateVariation;
    private calculateConfidence;
    private assessAudioQuality;
    private checkVocabularyMatch;
    private formatRecognitionResult;
    private analyzeVoiceProfile;
    private classifyVoiceType;
    private updateRecognitionParameters;
    private updateRecognitionStats;
}
interface RecognitionConfig {
    confidenceThreshold: number;
    maxAlternatives: number;
    enableNoiseReduction: boolean;
    sampleRate: number;
    totalRecognitions?: number;
    averageConfidence?: number;
    lastRecognitionTime?: Date;
}
interface RecognitionStats {
    totalRecognitions: number;
    averageConfidence: number;
    loadedLanguages: Language[];
    lastRecognitionTime: Date;
}
declare module '../../interfaces/voice' {
    interface RecognitionResult {
        error?: string;
    }
}
export {};
//# sourceMappingURL=SpeechRecognitionEngine.d.ts.map