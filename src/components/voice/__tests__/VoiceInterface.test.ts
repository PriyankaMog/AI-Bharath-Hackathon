/**
 * Unit tests for VoiceInterface component
 */

import { VoiceInterface, ConversationState } from '../VoiceInterface';
import { Language } from '../../../types/enums';

// Mock MediaRecorder
class MockMediaRecorder {
  state: string = 'inactive';
  ondataavailable: ((event: any) => void) | null = null;
  onstop: (() => void) | null = null;
  onerror: ((event: any) => void) | null = null;

  constructor(stream: any, options?: any) {
    this.state = 'inactive';
  }

  start() {
    this.state = 'recording';
    // Simulate data available after a short delay
    setTimeout(() => {
      if (this.ondataavailable) {
        this.ondataavailable({
          data: new Blob(['mock audio data'], { type: 'audio/wav' })
        });
      }
    }, 10);
  }

  stop() {
    this.state = 'inactive';
    if (this.onstop) {
      this.onstop();
    }
  }

  pause() {
    this.state = 'paused';
  }

  resume() {
    this.state = 'recording';
  }
}

// Mock browser APIs for testing
const mockMediaDevices = {
  getUserMedia: jest.fn()
};

const mockSpeechSynthesis = {
  speak: jest.fn((utterance) => {
    // Simulate successful speech synthesis
    setTimeout(() => {
      if (utterance.onend) {
        utterance.onend();
      }
    }, 10);
  }),
  cancel: jest.fn(),
  getVoices: jest.fn().mockReturnValue([
    { name: 'English Voice', lang: 'en-IN' },
    { name: 'Kannada Voice', lang: 'kn-IN' }
  ])
};

const mockAudioContext = jest.fn().mockImplementation(() => ({
  createBuffer: jest.fn(),
  decodeAudioData: jest.fn().mockResolvedValue({}),
  close: jest.fn(),
  state: 'running',
  sampleRate: 44100
}));

const mockSpeechSynthesisUtterance = jest.fn().mockImplementation((text) => ({
  text,
  lang: 'en-IN',
  rate: 0.9,
  pitch: 1.0,
  volume: 0.8,
  onend: null,
  onerror: null
}));

// Setup global mocks
Object.defineProperty(global, 'navigator', {
  value: {
    mediaDevices: mockMediaDevices
  },
  writable: true
});

Object.defineProperty(global, 'window', {
  value: {
    AudioContext: mockAudioContext,
    speechSynthesis: mockSpeechSynthesis,
    SpeechSynthesisUtterance: mockSpeechSynthesisUtterance,
    MediaRecorder: MockMediaRecorder
  },
  writable: true
});

Object.defineProperty(global, 'MediaRecorder', {
  value: MockMediaRecorder,
  writable: true
});

Object.defineProperty(global, 'AudioContext', {
  value: mockAudioContext,
  writable: true
});

Object.defineProperty(global, 'SpeechSynthesisUtterance', {
  value: mockSpeechSynthesisUtterance,
  writable: true
});

describe('VoiceInterface', () => {
  let voiceInterface: VoiceInterface;

  beforeEach(() => {
    voiceInterface = new VoiceInterface();
    jest.clearAllMocks();
  });

  afterEach(async () => {
    await voiceInterface.cleanup();
  });

  describe('Initialization', () => {
    test('should initialize with correct default state', () => {
      expect(voiceInterface.isCurrentlyListening()).toBe(false);
      expect(voiceInterface.getConversationState()).toBe(ConversationState.IDLE);
    });

    test('should initialize audio quality metrics', () => {
      const metrics = voiceInterface.getAudioQuality();
      
      expect(metrics.noiseLevel).toBeGreaterThanOrEqual(0);
      expect(metrics.noiseLevel).toBeLessThanOrEqual(1);
      expect(metrics.signalStrength).toBeGreaterThanOrEqual(0);
      expect(metrics.signalStrength).toBeLessThanOrEqual(1);
      expect(metrics.recognitionConfidence).toBeGreaterThanOrEqual(0);
      expect(metrics.recognitionConfidence).toBeLessThanOrEqual(1);
    });
  });

  describe('Noise Threshold Management', () => {
    test('should set valid noise threshold', () => {
      expect(() => voiceInterface.setNoiseThreshold(0.5)).not.toThrow();
      expect(() => voiceInterface.setNoiseThreshold(0)).not.toThrow();
      expect(() => voiceInterface.setNoiseThreshold(1)).not.toThrow();
    });

    test('should reject invalid noise threshold values', () => {
      expect(() => voiceInterface.setNoiseThreshold(-0.1)).toThrow('Noise threshold must be between 0 and 1');
      expect(() => voiceInterface.setNoiseThreshold(1.1)).toThrow('Noise threshold must be between 0 and 1');
    });

    test('should affect audio quality metrics', () => {
      voiceInterface.setNoiseThreshold(0.2);
      const metrics = voiceInterface.getAudioQuality();
      expect(metrics.noiseLevel).toBeLessThanOrEqual(0.2);
    });
  });

  describe('Audio Listening', () => {
    test('should start listening successfully', async () => {
      const mockStream = {
        getTracks: jest.fn().mockReturnValue([{ stop: jest.fn() }])
      };
      
      mockMediaDevices.getUserMedia.mockResolvedValue(mockStream);

      await voiceInterface.startListening();
      
      expect(voiceInterface.isCurrentlyListening()).toBe(true);
      expect(voiceInterface.getConversationState()).toBe(ConversationState.LISTENING);
      expect(mockMediaDevices.getUserMedia).toHaveBeenCalledWith({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 16000
        }
      });
    });

    test('should handle start listening errors', async () => {
      mockMediaDevices.getUserMedia.mockRejectedValue(new Error('Permission denied'));

      await expect(voiceInterface.startListening()).rejects.toThrow('Failed to start listening');
      expect(voiceInterface.isCurrentlyListening()).toBe(false);
      expect(voiceInterface.getConversationState()).toBe(ConversationState.ERROR);
    });

    test('should prevent multiple simultaneous listening sessions', async () => {
      const mockStream = {
        getTracks: jest.fn().mockReturnValue([{ stop: jest.fn() }])
      };
      
      mockMediaDevices.getUserMedia.mockResolvedValue(mockStream);

      await voiceInterface.startListening();
      
      await expect(voiceInterface.startListening()).rejects.toThrow('Already listening');
    });

    test('should stop listening and return recognized text', async () => {
      // First start listening
      const mockStream = {
        getTracks: jest.fn().mockReturnValue([{ stop: jest.fn() }])
      };
      
      mockMediaDevices.getUserMedia.mockResolvedValue(mockStream);
      await voiceInterface.startListening();
      
      // Now stop listening
      const result = await voiceInterface.stopListening();
      
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
      expect(voiceInterface.isCurrentlyListening()).toBe(false);
      expect(voiceInterface.getConversationState()).toBe(ConversationState.IDLE);
    });

    test('should handle stop listening when not listening', async () => {
      await expect(voiceInterface.stopListening()).rejects.toThrow('Not currently listening');
    });
  });

  describe('Text-to-Speech', () => {
    test('should speak text in English', async () => {
      const text = 'Hello, this is a test message';
      
      await voiceInterface.speak(text, Language.ENGLISH);
      
      // In Node.js environment, this should complete without error
      expect(voiceInterface.getConversationState()).toBe(ConversationState.IDLE);
    });

    test('should speak text in Kannada', async () => {
      const text = 'ನಮಸ್ಕಾರ, ಇದು ಪರೀಕ್ಷಾ ಸಂದೇಶ';
      
      await voiceInterface.speak(text, Language.KANNADA);
      
      expect(voiceInterface.getConversationState()).toBe(ConversationState.IDLE);
    });

    test('should speak text in Tulu', async () => {
      const text = 'ನಮಸ್ಕಾರ, ಇಜ್ಜಿ ಪರೀಕ್ಷೆ ಸಂದೇಶ';
      
      await voiceInterface.speak(text, Language.TULU);
      
      expect(voiceInterface.getConversationState()).toBe(ConversationState.IDLE);
    });

    test('should reject empty text', async () => {
      await expect(voiceInterface.speak('', Language.ENGLISH)).rejects.toThrow('Text cannot be empty');
      await expect(voiceInterface.speak('   ', Language.ENGLISH)).rejects.toThrow('Text cannot be empty');
    });

    test('should handle speech synthesis in browser environment', async () => {
      // Mock browser environment
      const mockUtterance = {
        text: 'test',
        lang: 'en-IN',
        onend: null as any,
        onerror: null as any
      };
      
      (global.window.SpeechSynthesisUtterance as jest.Mock).mockReturnValue(mockUtterance);
      
      const speakPromise = voiceInterface.speak('test message', Language.ENGLISH);
      
      // Simulate successful speech synthesis
      setTimeout(() => {
        if (mockUtterance.onend) {
          mockUtterance.onend();
        }
      }, 10);
      
      await speakPromise;
      
      expect(mockSpeechSynthesis.speak).toHaveBeenCalled();
    });
  });

  describe('Language Support', () => {
    test('should handle all supported languages', async () => {
      const languages = [Language.ENGLISH, Language.KANNADA, Language.TULU];
      
      for (const language of languages) {
        await expect(voiceInterface.speak('Test message', language)).resolves.not.toThrow();
      }
    });

    test('should return appropriate language codes', () => {
      // This tests the private getLanguageCode method indirectly
      const voiceInterfaceAny = voiceInterface as any;
      
      expect(voiceInterfaceAny.getLanguageCode(Language.ENGLISH)).toBe('en-IN');
      expect(voiceInterfaceAny.getLanguageCode(Language.KANNADA)).toBe('kn-IN');
      expect(voiceInterfaceAny.getLanguageCode(Language.TULU)).toBe('tu-IN');
    });
  });

  describe('Audio Processing', () => {
    test('should apply noise filtering', () => {
      const voiceInterfaceAny = voiceInterface as any;
      
      // Mock audio buffer with proper getChannelData
      const mockChannelData = new Float32Array(1000);
      const mockAudioBuffer = {
        numberOfChannels: 1,
        length: 1000,
        sampleRate: 16000,
        getChannelData: jest.fn().mockReturnValue(mockChannelData)
      };

      // Mock the AudioContext createBuffer method to return a proper buffer
      const mockFilteredBuffer = {
        numberOfChannels: 1,
        length: 1000,
        sampleRate: 16000,
        getChannelData: jest.fn().mockReturnValue(new Float32Array(1000))
      };

      // Mock the audioContext.createBuffer call
      const originalCreateBuffer = voiceInterfaceAny.audioContext?.createBuffer;
      if (voiceInterfaceAny.audioContext) {
        voiceInterfaceAny.audioContext.createBuffer = jest.fn().mockReturnValue(mockFilteredBuffer);
      }

      // Test noise filtering
      const result = voiceInterfaceAny.applyNoiseFiltering(mockAudioBuffer);
      
      expect(result).toBeDefined();
      
      // Restore original method
      if (voiceInterfaceAny.audioContext && originalCreateBuffer) {
        voiceInterfaceAny.audioContext.createBuffer = originalCreateBuffer;
      }
    });

    test('should convert blob to audio buffer', async () => {
      const voiceInterfaceAny = voiceInterface as any;
      
      // Mock blob
      const mockBlob = {
        arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(1000))
      };

      // Mock the audioContext.decodeAudioData to return a proper buffer
      const mockAudioBuffer = {
        sampleRate: 16000,
        numberOfChannels: 1,
        length: 1000,
        getChannelData: jest.fn().mockReturnValue(new Float32Array(1000))
      };

      if (voiceInterfaceAny.audioContext) {
        voiceInterfaceAny.audioContext.decodeAudioData = jest.fn().mockResolvedValue(mockAudioBuffer);
      }

      const result = await voiceInterfaceAny.blobToAudioBuffer(mockBlob);
      
      expect(result).toBeDefined();
      expect(result.sampleRate).toBe(16000);
      expect(result.numberOfChannels).toBe(1);
    });

    test('should generate mock speech recognition results', async () => {
      const voiceInterfaceAny = voiceInterface as any;
      
      const mockAudioBuffer = {
        numberOfChannels: 1,
        length: 1000,
        sampleRate: 16000,
        getChannelData: jest.fn().mockReturnValue(new Float32Array(1000))
      };

      const result = await voiceInterfaceAny.mockSpeechRecognition(mockAudioBuffer);
      
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  });

  describe('Resource Management', () => {
    test('should cleanup resources properly', async () => {
      await voiceInterface.cleanup();
      
      expect(voiceInterface.isCurrentlyListening()).toBe(false);
      expect(voiceInterface.getConversationState()).toBe(ConversationState.IDLE);
    });

    test('should handle cleanup when resources are already cleaned', async () => {
      await voiceInterface.cleanup();
      await expect(voiceInterface.cleanup()).resolves.not.toThrow();
    });
  });

  describe('Error Handling', () => {
    test('should handle audio context initialization failure', () => {
      // Mock AudioContext constructor to throw
      const originalAudioContext = global.window.AudioContext;
      global.window.AudioContext = jest.fn().mockImplementation(() => {
        throw new Error('AudioContext not supported');
      });

      // Should not throw during construction
      expect(() => new VoiceInterface()).not.toThrow();

      // Restore original
      global.window.AudioContext = originalAudioContext;
    });

    test('should handle media device access failure', async () => {
      mockMediaDevices.getUserMedia.mockRejectedValue(new Error('Device not found'));

      await expect(voiceInterface.startListening()).rejects.toThrow('Failed to start listening');
    });

    test('should handle speech synthesis errors', async () => {
      // Mock SpeechSynthesis to throw an error
      const originalSpeak = mockSpeechSynthesis.speak;
      mockSpeechSynthesis.speak = jest.fn().mockImplementation(() => {
        throw new Error('Speech synthesis failed');
      });
      
      await expect(voiceInterface.speak('test message', Language.ENGLISH)).rejects.toThrow();
      
      // Restore original
      mockSpeechSynthesis.speak = originalSpeak;
    });
  });

  describe('State Management', () => {
    test('should track conversation state correctly', async () => {
      expect(voiceInterface.getConversationState()).toBe(ConversationState.IDLE);
      
      // State should change during operations
      const mockStream = {
        getTracks: jest.fn().mockReturnValue([{ stop: jest.fn() }])
      };
      mockMediaDevices.getUserMedia.mockResolvedValue(mockStream);
      
      await voiceInterface.startListening();
      expect(voiceInterface.getConversationState()).toBe(ConversationState.LISTENING);
      
      await voiceInterface.stopListening();
      expect(voiceInterface.getConversationState()).toBe(ConversationState.IDLE);
    });

    test('should handle error states correctly', async () => {
      mockMediaDevices.getUserMedia.mockRejectedValue(new Error('Permission denied'));
      
      try {
        await voiceInterface.startListening();
      } catch (error) {
        // Expected error
      }
      
      expect(voiceInterface.getConversationState()).toBe(ConversationState.ERROR);
    });
  });
});