/**
 * Voice Interface Component Interfaces
 * Handles audio input/output and speech processing
 */
import { Language } from '../types/enums';
export interface AudioBuffer {
    sampleRate: number;
    length: number;
    numberOfChannels: number;
    getChannelData(channel: number): Float32Array;
}
export interface AudioQualityMetrics {
    noiseLevel: number;
    signalStrength: number;
    recognitionConfidence: number;
}
export interface VoiceInterface {
    startListening(): Promise<void>;
    stopListening(): Promise<string>;
    speak(text: string, language: Language): Promise<void>;
    setNoiseThreshold(threshold: number): void;
    getAudioQuality(): AudioQualityMetrics;
}
export interface RecognitionResult {
    text: string;
    confidence: number;
    alternatives: string[];
    language: Language;
}
export interface SpeechRecognition {
    recognize(audioData: AudioBuffer, language: Language): Promise<RecognitionResult>;
    loadLanguageModel(language: Language): Promise<void>;
    calibrateForUser(userSamples: AudioBuffer[]): Promise<void>;
}
//# sourceMappingURL=voice.d.ts.map