"use strict";
/**
 * Voice Interface Component Implementation
 * Handles audio input/output and speech processing for the GramAI system
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConversationState = exports.VoiceInterface = void 0;
const enums_1 = require("../../types/enums");
class VoiceInterface {
    constructor() {
        this.isListening = false;
        this.noiseThreshold = 0.1;
        this.currentLanguage = enums_1.Language.ENGLISH;
        this.conversationState = ConversationState.IDLE;
        this.audioContext = null;
        this.mediaRecorder = null;
        this.audioChunks = [];
        this.stream = null;
        this.initializeAudioContext();
    }
    /**
     * Initialize audio context for web audio processing
     */
    async initializeAudioContext() {
        try {
            // Check if we're in a browser environment
            if (typeof window !== 'undefined' && window.AudioContext) {
                this.audioContext = new AudioContext();
            }
            else {
                // For Node.js environment, we'll use mock implementation
                console.log('Running in Node.js environment - using mock audio implementation');
            }
        }
        catch (error) {
            console.warn('Failed to initialize audio context:', error);
        }
    }
    /**
     * Start listening for audio input
     */
    async startListening() {
        if (this.isListening) {
            throw new Error('Already listening');
        }
        try {
            this.conversationState = ConversationState.LISTENING;
            this.isListening = true;
            this.audioChunks = [];
            // In browser environment
            if (typeof navigator !== 'undefined' && navigator.mediaDevices) {
                this.stream = await navigator.mediaDevices.getUserMedia({
                    audio: {
                        echoCancellation: true,
                        noiseSuppression: true,
                        autoGainControl: true,
                        sampleRate: 16000
                    }
                });
                this.mediaRecorder = new MediaRecorder(this.stream, {
                    mimeType: 'audio/webm;codecs=opus'
                });
                this.mediaRecorder.ondataavailable = (event) => {
                    if (event.data.size > 0) {
                        this.audioChunks.push(event.data);
                    }
                };
                this.mediaRecorder.start(100); // Collect data every 100ms
            }
            else {
                // Mock implementation for Node.js testing
                console.log('Mock: Started listening for audio input');
            }
        }
        catch (error) {
            this.isListening = false;
            this.conversationState = ConversationState.ERROR;
            throw new Error(`Failed to start listening: ${error}`);
        }
    }
    /**
     * Stop listening and return captured audio as text
     */
    async stopListening() {
        if (!this.isListening) {
            throw new Error('Not currently listening');
        }
        try {
            this.isListening = false;
            this.conversationState = ConversationState.PROCESSING;
            if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
                return new Promise((resolve, reject) => {
                    if (!this.mediaRecorder) {
                        reject(new Error('MediaRecorder not available'));
                        return;
                    }
                    this.mediaRecorder.onstop = async () => {
                        try {
                            const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
                            const audioBuffer = await this.blobToAudioBuffer(audioBlob);
                            // Apply noise filtering
                            const filteredBuffer = this.applyNoiseFiltering(audioBuffer);
                            // Mock speech recognition - in real implementation, this would
                            // interface with speech recognition service
                            const recognizedText = await this.mockSpeechRecognition(filteredBuffer);
                            this.conversationState = ConversationState.IDLE;
                            this.cleanup();
                            resolve(recognizedText);
                        }
                        catch (error) {
                            this.conversationState = ConversationState.ERROR;
                            reject(error);
                        }
                    };
                    this.mediaRecorder.stop();
                });
            }
            else {
                // Mock implementation for Node.js
                this.conversationState = ConversationState.IDLE;
                return 'Mock recognized text from audio input';
            }
        }
        catch (error) {
            this.conversationState = ConversationState.ERROR;
            throw new Error(`Failed to stop listening: ${error}`);
        }
    }
    /**
     * Speak text using text-to-speech synthesis
     */
    async speak(text, language) {
        if (!text || text.trim().length === 0) {
            throw new Error('Text cannot be empty');
        }
        try {
            this.conversationState = ConversationState.SPEAKING;
            this.currentLanguage = language;
            // In browser environment
            if (typeof window !== 'undefined' && window.speechSynthesis) {
                return new Promise((resolve, reject) => {
                    const utterance = new SpeechSynthesisUtterance(text);
                    // Set language based on input
                    utterance.lang = this.getLanguageCode(language);
                    utterance.rate = 0.9;
                    utterance.pitch = 1.0;
                    utterance.volume = 0.8;
                    utterance.onend = () => {
                        this.conversationState = ConversationState.IDLE;
                        resolve();
                    };
                    utterance.onerror = (event) => {
                        this.conversationState = ConversationState.ERROR;
                        reject(new Error(`Speech synthesis failed: ${event.error}`));
                    };
                    window.speechSynthesis.speak(utterance);
                });
            }
            else {
                // Mock implementation for Node.js
                console.log(`Mock TTS: Speaking "${text}" in ${language}`);
                this.conversationState = ConversationState.IDLE;
                return Promise.resolve();
            }
        }
        catch (error) {
            this.conversationState = ConversationState.ERROR;
            throw new Error(`Failed to speak text: ${error}`);
        }
    }
    /**
     * Set noise threshold for audio filtering
     */
    setNoiseThreshold(threshold) {
        if (threshold < 0 || threshold > 1) {
            throw new Error('Noise threshold must be between 0 and 1');
        }
        this.noiseThreshold = threshold;
    }
    /**
     * Get current audio quality metrics
     */
    getAudioQuality() {
        // In a real implementation, this would analyze the current audio stream
        // For now, return mock values
        return {
            noiseLevel: Math.random() * this.noiseThreshold,
            signalStrength: 0.7 + Math.random() * 0.3,
            recognitionConfidence: 0.8 + Math.random() * 0.2
        };
    }
    /**
     * Get current conversation state
     */
    getConversationState() {
        return this.conversationState;
    }
    /**
     * Check if currently listening
     */
    isCurrentlyListening() {
        return this.isListening;
    }
    /**
     * Cleanup resources
     */
    async cleanup() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
        if (this.mediaRecorder) {
            this.mediaRecorder = null;
        }
        if (this.audioContext && this.audioContext.state !== 'closed') {
            await this.audioContext.close();
            this.audioContext = null;
        }
        this.audioChunks = [];
        this.isListening = false;
        this.conversationState = ConversationState.IDLE;
    }
    // Private helper methods
    async blobToAudioBuffer(blob) {
        if (this.audioContext) {
            const arrayBuffer = await blob.arrayBuffer();
            return await this.audioContext.decodeAudioData(arrayBuffer);
        }
        else {
            // Mock AudioBuffer for Node.js environment
            return {
                sampleRate: 16000,
                length: 16000, // 1 second of audio
                numberOfChannels: 1,
                getChannelData: (channel) => new Float32Array(16000)
            };
        }
    }
    applyNoiseFiltering(audioBuffer) {
        // Simple noise filtering implementation
        // In a real system, this would use more sophisticated algorithms
        if (!this.audioContext) {
            return audioBuffer; // Return as-is for mock environment
        }
        const filteredBuffer = this.audioContext.createBuffer(audioBuffer.numberOfChannels, audioBuffer.length, audioBuffer.sampleRate);
        for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
            const inputData = audioBuffer.getChannelData(channel);
            const outputData = filteredBuffer.getChannelData(channel);
            for (let i = 0; i < inputData.length; i++) {
                // Simple noise gate - suppress signals below threshold
                if (Math.abs(inputData[i]) > this.noiseThreshold) {
                    outputData[i] = inputData[i];
                }
                else {
                    outputData[i] = 0;
                }
            }
        }
        return filteredBuffer;
    }
    async mockSpeechRecognition(audioBuffer) {
        // Mock speech recognition - in real implementation, this would
        // send audio to speech recognition service
        // Simulate processing time
        await new Promise(resolve => setTimeout(resolve, 500));
        // Return mock recognized text based on current language
        const mockPhrases = {
            [enums_1.Language.ENGLISH]: [
                'Hello, I need information about government schemes',
                'What healthcare facilities are available nearby',
                'Tell me about education opportunities',
                'I want to know about agricultural subsidies'
            ],
            [enums_1.Language.KANNADA]: [
                'ನಮಸ್ಕಾರ, ನನಗೆ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳ ಬಗ್ಗೆ ಮಾಹಿತಿ ಬೇಕು',
                'ಹತ್ತಿರದ ಆರೋಗ್ಯ ಸೌಲಭ್ಯಗಳು ಯಾವುವು',
                'ಶಿಕ್ಷಣ ಅವಕಾಶಗಳ ಬಗ್ಗೆ ಹೇಳಿ',
                'ಕೃಷಿ ಸಬ್ಸಿಡಿಗಳ ಬಗ್ಗೆ ತಿಳಿಯಲು ಬಯಸುತ್ತೇನೆ'
            ],
            [enums_1.Language.TULU]: [
                'ನಮಸ್ಕಾರ, ಎಂಕ್ ಸರ್ಕಾರಿ ಯೋಜನೆಲೆನ್ ಬಗ್ಗೆ ಮಾಹಿತಿ ಬೇಕ್',
                'ಒಡ್ಡಾನೆ ಆರೋಗ್ಯ ಸೌಲಭ್ಯೊಲು ಎನ್ಚಿನವು',
                'ಶಿಕ್ಷಣ ಅವಕಾಶೊಲೆನ್ ಬಗ್ಗೆ ಪಣ್',
                'ಕೃಷಿ ಸಬ್ಸಿಡಿಲೆನ್ ಬಗ್ಗೆ ತೆರಿಯೊಣ್ ಬಯ್ಸುಂಡು'
            ]
        };
        const phrases = mockPhrases[this.currentLanguage] || mockPhrases[enums_1.Language.ENGLISH];
        return phrases[Math.floor(Math.random() * phrases.length)];
    }
    getLanguageCode(language) {
        switch (language) {
            case enums_1.Language.KANNADA:
                return 'kn-IN';
            case enums_1.Language.TULU:
                return 'tu-IN'; // Note: Tulu may not be supported by all TTS engines
            case enums_1.Language.ENGLISH:
            default:
                return 'en-IN';
        }
    }
}
exports.VoiceInterface = VoiceInterface;
/**
 * Conversation state enumeration
 */
var ConversationState;
(function (ConversationState) {
    ConversationState["IDLE"] = "idle";
    ConversationState["LISTENING"] = "listening";
    ConversationState["PROCESSING"] = "processing";
    ConversationState["SPEAKING"] = "speaking";
    ConversationState["ERROR"] = "error";
})(ConversationState || (exports.ConversationState = ConversationState = {}));
//# sourceMappingURL=VoiceInterface.js.map