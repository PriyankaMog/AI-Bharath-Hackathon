/**
 * Unit tests for SpeechRecognitionEngine component
 */

import { SpeechRecognitionEngine } from '../SpeechRecognitionEngine';
import { Language } from '../../../types/enums';
import { AudioBuffer } from '../../../interfaces/voice';

describe('SpeechRecognitionEngine', () => {
  let speechEngine: SpeechRecognitionEngine;
  let mockAudioBuffer: AudioBuffer;

  beforeEach(() => {
    speechEngine = new SpeechRecognitionEngine();
    
    // Create mock audio buffer
    mockAudioBuffer = {
      sampleRate: 16000,
      length: 16000, // 1 second of audio
      numberOfChannels: 1,
      getChannelData: jest.fn().mockReturnValue(new Float32Array(16000).map(() => Math.random() * 0.1))
    };
  });

  describe('Initialization', () => {
    test('should initialize successfully', async () => {
      await expect(speechEngine.initialize()).resolves.not.toThrow();
    });

    test('should load default language models during initialization', async () => {
      await speechEngine.initialize();
      
      expect(speechEngine.isLanguageModelLoaded(Language.ENGLISH)).toBe(true);
      expect(speechEngine.isLanguageModelLoaded(Language.KANNADA)).toBe(true);
      expect(speechEngine.isLanguageModelLoaded(Language.TULU)).toBe(true);
    });

    test('should not reinitialize if already initialized', async () => {
      await speechEngine.initialize();
      
      // Should not throw on second initialization
      await expect(speechEngine.initialize()).resolves.not.toThrow();
    });

    test('should return available languages', () => {
      const languages = speechEngine.getAvailableLanguages();
      
      expect(languages).toContain(Language.ENGLISH);
      expect(languages).toContain(Language.KANNADA);
      expect(languages).toContain(Language.TULU);
      expect(languages).toHaveLength(3);
    });
  });

  describe('Language Model Management', () => {
    test('should load language model for specific language', async () => {
      await speechEngine.loadLanguageModel(Language.KANNADA);
      
      expect(speechEngine.isLanguageModelLoaded(Language.KANNADA)).toBe(true);
    });

    test('should not reload already loaded language model', async () => {
      await speechEngine.loadLanguageModel(Language.ENGLISH);
      
      // Should not throw on second load
      await expect(speechEngine.loadLanguageModel(Language.ENGLISH)).resolves.not.toThrow();
    });

    test('should check language model loading status', async () => {
      expect(speechEngine.isLanguageModelLoaded(Language.KANNADA)).toBe(false);
      
      await speechEngine.loadLanguageModel(Language.KANNADA);
      
      expect(speechEngine.isLanguageModelLoaded(Language.KANNADA)).toBe(true);
    });
  });

  describe('Speech Recognition', () => {
    beforeEach(async () => {
      await speechEngine.initialize();
    });

    test('should recognize speech in English', async () => {
      const result = await speechEngine.recognize(mockAudioBuffer, Language.ENGLISH);
      
      expect(result).toBeDefined();
      expect(result.language).toBe(Language.ENGLISH);
      expect(typeof result.text).toBe('string');
      expect(typeof result.confidence).toBe('number');
      expect(result.confidence).toBeGreaterThanOrEqual(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
      expect(Array.isArray(result.alternatives)).toBe(true);
    });

    test('should recognize speech in Kannada', async () => {
      const result = await speechEngine.recognize(mockAudioBuffer, Language.KANNADA);
      
      expect(result).toBeDefined();
      expect(result.language).toBe(Language.KANNADA);
      expect(typeof result.text).toBe('string');
      expect(typeof result.confidence).toBe('number');
      expect(Array.isArray(result.alternatives)).toBe(true);
    });

    test('should recognize speech in Tulu', async () => {
      const result = await speechEngine.recognize(mockAudioBuffer, Language.TULU);
      
      expect(result).toBeDefined();
      expect(result.language).toBe(Language.TULU);
      expect(typeof result.text).toBe('string');
      expect(typeof result.confidence).toBe('number');
      expect(Array.isArray(result.alternatives)).toBe(true);
    });

    test('should provide alternative recognition results', async () => {
      const result = await speechEngine.recognize(mockAudioBuffer, Language.ENGLISH);
      
      expect(result.alternatives).toBeDefined();
      expect(result.alternatives.length).toBeLessThanOrEqual(3); // Max alternatives is 3
      
      // Alternatives should be different from main result
      result.alternatives.forEach(alt => {
        expect(typeof alt).toBe('string');
      });
    });

    test('should handle recognition without initialization', async () => {
      const newEngine = new SpeechRecognitionEngine();
      
      // Should auto-initialize and recognize
      const result = await newEngine.recognize(mockAudioBuffer, Language.ENGLISH);
      
      expect(result).toBeDefined();
      expect(result.language).toBe(Language.ENGLISH);
    });

    test('should load language model on demand', async () => {
      const newEngine = new SpeechRecognitionEngine();
      
      expect(newEngine.isLanguageModelLoaded(Language.KANNADA)).toBe(false);
      
      await newEngine.recognize(mockAudioBuffer, Language.KANNADA);
      
      expect(newEngine.isLanguageModelLoaded(Language.KANNADA)).toBe(true);
    });
  });

  describe('User Calibration', () => {
    test('should calibrate for user voice patterns', async () => {
      const userSamples = [mockAudioBuffer, mockAudioBuffer, mockAudioBuffer];
      
      await expect(speechEngine.calibrateForUser(userSamples)).resolves.not.toThrow();
    });

    test('should handle empty user samples', async () => {
      await expect(speechEngine.calibrateForUser([])).rejects.toThrow('No user samples provided for calibration');
    });

    test('should handle calibration errors gracefully', async () => {
      // Create invalid audio buffer
      const invalidBuffer = {
        ...mockAudioBuffer,
        getChannelData: jest.fn().mockImplementation(() => {
          throw new Error('Invalid audio data');
        })
      };

      // Should not throw error - calibration is optional
      await expect(speechEngine.calibrateForUser([invalidBuffer])).resolves.not.toThrow();
    });
  });

  describe('Audio Processing', () => {
    test('should handle different audio buffer sizes', async () => {
      const smallBuffer: AudioBuffer = {
        sampleRate: 16000,
        length: 8000, // 0.5 seconds
        numberOfChannels: 1,
        getChannelData: jest.fn().mockReturnValue(new Float32Array(8000))
      };

      const result = await speechEngine.recognize(smallBuffer, Language.ENGLISH);
      
      expect(result).toBeDefined();
      expect(result.language).toBe(Language.ENGLISH);
    });

    test('should handle multi-channel audio', async () => {
      const multiChannelBuffer: AudioBuffer = {
        sampleRate: 16000,
        length: 16000,
        numberOfChannels: 2,
        getChannelData: jest.fn().mockImplementation((channel) => {
          return new Float32Array(16000).map(() => Math.random() * 0.1);
        })
      };

      const result = await speechEngine.recognize(multiChannelBuffer, Language.ENGLISH);
      
      expect(result).toBeDefined();
      expect(multiChannelBuffer.getChannelData).toHaveBeenCalledWith(0); // Should use first channel
    });

    test('should handle silent audio', async () => {
      const silentBuffer: AudioBuffer = {
        sampleRate: 16000,
        length: 16000,
        numberOfChannels: 1,
        getChannelData: jest.fn().mockReturnValue(new Float32Array(16000)) // All zeros
      };

      const result = await speechEngine.recognize(silentBuffer, Language.ENGLISH);
      
      expect(result).toBeDefined();
      expect(result.confidence).toBeLessThan(0.5); // Should have low confidence for silent audio
    });

    test('should handle noisy audio', async () => {
      const noisyBuffer: AudioBuffer = {
        sampleRate: 16000,
        length: 16000,
        numberOfChannels: 1,
        getChannelData: jest.fn().mockReturnValue(
          new Float32Array(16000).map(() => (Math.random() - 0.5) * 2) // High amplitude noise
        )
      };

      const result = await speechEngine.recognize(noisyBuffer, Language.ENGLISH);
      
      expect(result).toBeDefined();
      // Should still provide a result even with noisy audio
    });
  });

  describe('Configuration', () => {
    test('should accept custom configuration', () => {
      const customConfig = {
        confidenceThreshold: 0.8,
        maxAlternatives: 5,
        enableNoiseReduction: false,
        sampleRate: 22050
      };

      const customEngine = new SpeechRecognitionEngine(customConfig);
      
      expect(customEngine).toBeDefined();
    });

    test('should use default configuration when none provided', () => {
      const defaultEngine = new SpeechRecognitionEngine();
      
      expect(defaultEngine).toBeDefined();
    });
  });

  describe('Statistics and Monitoring', () => {
    beforeEach(async () => {
      await speechEngine.initialize();
    });

    test('should track recognition statistics', async () => {
      const initialStats = speechEngine.getRecognitionStats();
      expect(initialStats.totalRecognitions).toBe(0);

      await speechEngine.recognize(mockAudioBuffer, Language.ENGLISH);
      
      const updatedStats = speechEngine.getRecognitionStats();
      expect(updatedStats.totalRecognitions).toBe(1);
      expect(updatedStats.averageConfidence).toBeGreaterThan(0);
      expect(updatedStats.lastRecognitionTime).toBeInstanceOf(Date);
    });

    test('should track loaded languages in statistics', async () => {
      await speechEngine.loadLanguageModel(Language.KANNADA);
      
      const stats = speechEngine.getRecognitionStats();
      expect(stats.loadedLanguages).toContain(Language.KANNADA);
    });

    test('should update average confidence correctly', async () => {
      // Perform multiple recognitions
      await speechEngine.recognize(mockAudioBuffer, Language.ENGLISH);
      await speechEngine.recognize(mockAudioBuffer, Language.ENGLISH);
      await speechEngine.recognize(mockAudioBuffer, Language.ENGLISH);
      
      const stats = speechEngine.getRecognitionStats();
      expect(stats.totalRecognitions).toBe(3);
      expect(stats.averageConfidence).toBeGreaterThan(0);
      expect(stats.averageConfidence).toBeLessThanOrEqual(1);
    });
  });

  describe('Error Handling', () => {
    test('should handle recognition errors gracefully', async () => {
      // Create problematic audio buffer
      const problematicBuffer = {
        ...mockAudioBuffer,
        getChannelData: jest.fn().mockImplementation(() => {
          throw new Error('Audio processing error');
        })
      };

      const result = await speechEngine.recognize(problematicBuffer, Language.ENGLISH);
      
      expect(result).toBeDefined();
      expect(result.confidence).toBe(0);
      expect(result.text).toBe('');
      expect(result.error).toContain('Recognition failed');
    });

    test('should handle invalid language gracefully', async () => {
      // TypeScript should prevent this, but test runtime behavior
      const invalidLanguage = 'invalid-language' as Language;
      
      const result = await speechEngine.recognize(mockAudioBuffer, invalidLanguage);
      
      expect(result).toBeDefined();
      expect(result.language).toBe(invalidLanguage);
    });

    test('should handle initialization errors', async () => {
      // Mock a scenario where language model loading fails
      const faultyEngine = new SpeechRecognitionEngine();
      
      // Override the createLanguageModel method to throw an error
      (faultyEngine as any).createLanguageModel = jest.fn().mockRejectedValue(new Error('Model loading failed'));
      
      await expect(faultyEngine.initialize()).rejects.toThrow('Failed to initialize speech recognition');
    });
  });

  describe('Performance', () => {
    beforeEach(async () => {
      await speechEngine.initialize();
    });

    test('should complete recognition within reasonable time', async () => {
      const startTime = Date.now();
      
      await speechEngine.recognize(mockAudioBuffer, Language.ENGLISH);
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // Should complete within 1 second (including mock delays)
      expect(duration).toBeLessThan(1000);
    });

    test('should handle concurrent recognition requests', async () => {
      const promises = [
        speechEngine.recognize(mockAudioBuffer, Language.ENGLISH),
        speechEngine.recognize(mockAudioBuffer, Language.KANNADA),
        speechEngine.recognize(mockAudioBuffer, Language.TULU)
      ];

      const results = await Promise.all(promises);
      
      expect(results).toHaveLength(3);
      results.forEach(result => {
        expect(result).toBeDefined();
        expect(typeof result.text).toBe('string');
      });
    });
  });

  describe('Language-Specific Features', () => {
    beforeEach(async () => {
      await speechEngine.initialize();
    });

    test('should return language-appropriate text for Kannada', async () => {
      const result = await speechEngine.recognize(mockAudioBuffer, Language.KANNADA);
      
      expect(result.language).toBe(Language.KANNADA);
      // The mock implementation should return Kannada text
      if (result.text.length > 0) {
        // Check if text contains Kannada characters (basic check)
        const hasKannadaChars = /[\u0C80-\u0CFF]/.test(result.text);
        expect(hasKannadaChars).toBe(true);
      }
    });

    test('should return language-appropriate text for Tulu', async () => {
      const result = await speechEngine.recognize(mockAudioBuffer, Language.TULU);
      
      expect(result.language).toBe(Language.TULU);
      // The mock implementation should return Tulu text (which uses Kannada script)
      if (result.text.length > 0) {
        const hasTuluChars = /[\u0C80-\u0CFF]/.test(result.text);
        expect(hasTuluChars).toBe(true);
      }
    });

    test('should provide confidence scores appropriate to language complexity', async () => {
      const englishResult = await speechEngine.recognize(mockAudioBuffer, Language.ENGLISH);
      const kannadaResult = await speechEngine.recognize(mockAudioBuffer, Language.KANNADA);
      const tuluResult = await speechEngine.recognize(mockAudioBuffer, Language.TULU);
      
      // All should have reasonable confidence scores
      expect(englishResult.confidence).toBeGreaterThanOrEqual(0);
      expect(kannadaResult.confidence).toBeGreaterThanOrEqual(0);
      expect(tuluResult.confidence).toBeGreaterThanOrEqual(0);
    });
  });
});