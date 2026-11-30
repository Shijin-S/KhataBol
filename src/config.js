import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: 'gemini-2.5-flash',
  paths: {
    root: rootDir,
    dataDir: path.join(rootDir, 'data'),
    khataJson: path.join(rootDir, 'data', 'khata.json'),
    seedJson: path.join(rootDir, 'data', 'seed.json'),
    clientDist: path.join(rootDir, 'client', 'dist')
  },
  supportedLanguages: ['en', 'hi', 'ml', 'ta'],
  defaultLanguage: 'en'
};
