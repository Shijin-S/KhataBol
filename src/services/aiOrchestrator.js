import { config } from '../config.js';
import { logger } from '../utils/logger.js';
import { parseWithGemini } from './geminiEngine.js';
import { parseVoiceTranscriptLocal, parseCorrection } from './localParserEngine.js';

class AIOrchestrator {
  constructor() {
    this.geminiAvailable = Boolean(config.geminiApiKey);
    if (!this.geminiAvailable) {
      logger.warn('GEMINI_API_KEY not set — Running in Local Smart-Parser Mode');
    } else {
      logger.info('GEMINI_API_KEY detected — Gemini 2.5 Flash initialized with local fallback');
    }
  }

  getMode() {
    return Boolean(config.geminiApiKey) ? 'gemini' : 'local_fallback';
  }

  isGeminiConfigured() {
    return Boolean(config.geminiApiKey);
  }

  /**
   * Parses voice transcript using Gemini if available, or falls back to Local Smart-Parser.
   */
  async parseTranscript(transcript, preferredLanguage = 'en', activeEntry = null) {
    if (!transcript || typeof transcript !== 'string') {
      return {
        engine: 'local-smart-parser',
        intent: 'UNKNOWN',
        confidence: 0,
        data: null,
        readbackMessage: 'No voice transcript received.'
      };
    }

    if (this.isGeminiConfigured()) {
      try {
        logger.info(`Attempting Gemini parsing for: "${transcript}"`);
        const geminiResult = await parseWithGemini(transcript, preferredLanguage, activeEntry);
        logger.success('Gemini parsed transcript successfully');
        return geminiResult;
      } catch (err) {
        logger.warn(`Gemini parsing failed or timed out (${err.message}). Falling back to Local Smart-Parser.`);
      }
    }

    // Local deterministic smart-parser fallback
    logger.info(`Running Local Smart-Parser for: "${transcript}"`);
    const localResult = parseVoiceTranscriptLocal(transcript, preferredLanguage, activeEntry);
    return localResult;
  }

  /**
   * Processes voice correction on active entry.
   */
  async processCorrection(transcript, activeEntry) {
    if (this.isGeminiConfigured()) {
      try {
        const geminiResult = await parseWithGemini(transcript, 'en', activeEntry);
        if (geminiResult.intent === 'CORRECTION' && geminiResult.correction) {
          return {
            engine: config.geminiModel,
            appliedCorrection: geminiResult.correction,
            readbackMessage: geminiResult.readbackMessage
          };
        }
      } catch (err) {
        logger.warn(`Gemini correction parsing failed (${err.message}). Falling back to local parser.`);
      }
    }

    const localCorrection = parseCorrection(transcript, activeEntry);
    if (localCorrection) {
      return {
        engine: 'local-smart-parser',
        appliedCorrection: {
          field: localCorrection.field,
          previousValue: localCorrection.previousValue,
          newValue: localCorrection.newValue
        },
        readbackMessage: localCorrection.readbackMessage
      };
    }

    return null;
  }
}

export const aiOrchestrator = new AIOrchestrator();
