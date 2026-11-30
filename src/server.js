import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { config } from './config.js';
import { logger } from './utils/logger.js';
import { storageEngine } from './services/storageEngine.js';
import { aiOrchestrator } from './services/aiOrchestrator.js';

// Route imports
import healthRoutes from './routes/health.routes.js';
import voiceRoutes from './routes/voice.routes.js';
import ledgerRoutes from './routes/ledger.routes.js';
import summaryRoutes from './routes/summary.routes.js';
import reminderRoutes from './routes/reminder.routes.js';

const app = express();

// Core Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging in development
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    logger.info(`${req.method} ${req.path}`);
  }
  next();
});

// Mount API Routes
app.use('/api', healthRoutes);
app.use('/api/voice', voiceRoutes);
app.use('/api/ledger', ledgerRoutes);
app.use('/api/summary', summaryRoutes);
app.use('/api/reminder', reminderRoutes);

// Static Asset Serving for Single-Port (3000) Architecture
const distPath = config.paths.clientDist;

if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  // Client-side SPA fallback
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  // Graceful placeholder when client/dist is not yet built
  app.get('/', (req, res) => {
    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>KhataBol API Server</title>
          <style>
            body { background: #0c1515; color: #00edfe; font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }
            .card { background: #162424; padding: 2.5rem; border-radius: 12px; border: 1px solid #1f3636; max-width: 500px; text-align: center; }
            h1 { margin-top: 0; }
            p { color: #94a3b8; }
            .badge { background: #00edfe22; color: #00edfe; padding: 4px 12px; border-radius: 9999px; font-size: 0.85rem; display: inline-block; margin-bottom: 1rem; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="badge">${aiOrchestrator.isGeminiConfigured() ? 'Gemini 2.5 Flash' : 'Local Smart-Parser Mode'}</div>
            <h1>KhataBol Backend Server</h1>
            <p>API is running smoothly on port <code>${config.port}</code>.</p>
            <p>Ready for Phase 3 Client Build. Test endpoints via <a style="color: #00edfe;" href="/api/health">/api/health</a> or <a style="color: #00edfe;" href="/api/ledger">/api/ledger</a>.</p>
          </div>
        </body>
      </html>
    `);
  });
}

// Global 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, error: 'API endpoint not found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  logger.error('Unhandled server error', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: err.message
  });
});

// Server Initialization
async function bootstrap() {
  try {
    await storageEngine.init();
    app.listen(config.port, () => {
      logger.success(`=======================================================`);
      logger.success(` KhataBol Server listening on port ${config.port}`);
      logger.success(` Engine Mode: ${aiOrchestrator.getMode()}`);
      logger.success(` Health check: http://localhost:${config.port}/api/health`);
      logger.success(`=======================================================`);
    });
  } catch (err) {
    logger.error('Failed to start server', err);
    process.exit(1);
  }
}

bootstrap();

export default app;
