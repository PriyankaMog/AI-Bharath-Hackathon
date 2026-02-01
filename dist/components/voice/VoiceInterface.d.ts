/**
 * Voice Interface Component Implementation
 * Handles audio input/output and speech processing for the GramAI system
 */
import { VoiceInterface as IVoiceInterface, AudioQualityMetrics } from '../../interfaces/voice';
import { Language } from '../../types/enums';
export declare class VoiceInterface implements IVoiceInterface {
    private isListening;
    private noiseThreshold;
    private currentLanguage;
    private conversationState;
    private audioContext;
    private mediaRecorder;
    private audioChunks;
    private stream;
    constructor();
    /**
     * Initialize audio context for web audio processing
     */
    private initializeAudioContext;
    /**
     * Start listening for audio input
     */
    startListening(): Promise<void>;
    /**
     * Stop listening and return captured audio as text
     */
    stopListening(): Promise<string>;
    /**
     * Speak text using text-to-speech synthesis
     */
    speak(text: string, language: Language): Promise<void>;
    /**
     * Set noise threshold for audio filtering
     */
    setNoiseThreshold(threshold: number): void;
    /**
     * Get current audio quality metrics
     */
    getAudioQuality(): AudioQualityMetrics;
    /**
     * Get current conversation state
     */
    getConversationState(): ConversationState;
    /**
     * Check if currently listening
     */
    isCurrentlyListening(): boolean;
    /**
     * Cleanup resources
     */
    cleanup(): Promise<void>;
    private blobToAudioBuffer;
    private applyNoiseFiltering;
    private mockSpeechRecognition;
    private getLanguageCode;
}
/**
 * Conversation state enumeration
 */
export declare enum ConversationState {
    IDLE = "idle",
    LISTENING = "listening",
    PROCESSING = "processing",
    SPEAKING = "speaking",
    ERROR = "error"
}
//# sourceMappingURL=VoiceInterface.d.ts.map