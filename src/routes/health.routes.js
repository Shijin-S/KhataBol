import { Router } from 'express';
import { aiOrchestrator } from '../services/aiOrchestrator.js';
import { storageEngine } from '../services/storageEngine.js';

const router = Router();

router.get('/health', async (req, res) => {
  try {
    const customers = await storageEngine.getCustomers();
    const mode = aiOrchestrator.getMode();
    const isGeminiConfigured = aiOrchestrator.isGeminiConfigured();

    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      mode,
      geminiConfigured: isGeminiConfigured,
      engineBanner: isGeminiConfigured
        ? 'Gemini 2.5 Flash Connected'
        : 'GEMINI_API_KEY not set — Running in Local Smart-Parser Mode',
      recordCount: customers.length
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: err.message
    });
  }
});

export default router;
