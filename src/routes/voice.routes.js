import { Router } from 'express';
import { aiOrchestrator } from '../services/aiOrchestrator.js';
import { storageEngine } from '../services/storageEngine.js';
import { logger } from '../utils/logger.js';

const router = Router();

/**
 * POST /api/voice/parse
 * Parses natural speech into ledger entry or system command.
 */
router.post('/parse', async (req, res) => {
  try {
    const { transcript, preferredLanguage = 'en', activeEntry = null, commit = false } = req.body;

    if (!transcript || typeof transcript !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Transcript is required as a non-empty string.'
      });
    }

    const parseResult = await aiOrchestrator.parseTranscript(transcript, preferredLanguage, activeEntry);

    // If client requested immediate commit and valid transaction data was extracted
    let committedRecord = null;
    if (commit && parseResult.data && (parseResult.intent === 'LOG_CREDIT' || parseResult.intent === 'LOG_PAYMENT')) {
      const { customerName, type, amount, items, dueDate } = parseResult.data;
      if (customerName && amount > 0) {
        committedRecord = await storageEngine.recordTransaction({
          customerName,
          type,
          amount,
          items,
          dueDate,
          preferredLanguage
        });
      }
    }

    res.json({
      success: true,
      engine: parseResult.engine,
      intent: parseResult.intent,
      confidence: parseResult.confidence,
      data: parseResult.data,
      readbackMessage: parseResult.readbackMessage,
      committedRecord
    });
  } catch (err) {
    logger.error('Error in /api/voice/parse', err);
    res.status(500).json({
      success: false,
      error: 'Failed to process voice transcript',
      details: err.message
    });
  }
});

/**
 * POST /api/voice/correct
 * Applies spoken corrections to the active or recent entry.
 */
router.post('/correct', async (req, res) => {
  try {
    const { transcript, activeEntry } = req.body;

    if (!transcript) {
      return res.status(400).json({ success: false, error: 'Transcript is required.' });
    }

    const correctionResult = await aiOrchestrator.processCorrection(transcript, activeEntry);

    if (!correctionResult) {
      return res.status(422).json({
        success: false,
        error: 'Could not detect a valid correction from transcript.'
      });
    }

    const { field, previousValue, newValue } = correctionResult.appliedCorrection;
    let updatedEntry = {
      ...(activeEntry || {}),
      [field]: newValue
    };

    // If entry is persisted in storage, apply update to database
    if (activeEntry && activeEntry.id) {
      const persistedUpdate = await storageEngine.correctTransaction(activeEntry.id, field, newValue);
      if (persistedUpdate) {
        updatedEntry = persistedUpdate.transaction;
      }
    }

    res.json({
      success: true,
      engine: correctionResult.engine,
      appliedCorrection: { field, previousValue, newValue },
      updatedEntry,
      readbackMessage: correctionResult.readbackMessage
    });
  } catch (err) {
    logger.error('Error in /api/voice/correct', err);
    res.status(500).json({
      success: false,
      error: 'Failed to apply voice correction',
      details: err.message
    });
  }
});

export default router;
