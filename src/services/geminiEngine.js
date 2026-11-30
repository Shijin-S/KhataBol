import { GoogleGenAI } from '@google/genai';
import { config } from '../config.js';
import { logger } from '../utils/logger.js';
import { formatIndianDate } from '../utils/dateUtils.js';

let genAIClient = null;

function getClient() {
  if (!config.geminiApiKey) {
    return null;
  }
  if (!genAIClient) {
    genAIClient = new GoogleGenAI({ apiKey: config.geminiApiKey });
  }
  return genAIClient;
}

const PARSE_SYSTEM_INSTRUCTION = `
You are the AI parser for "KhataBol", a voice-first Indian digital ledger (udhaar khata) application.
Indian shopkeepers speak natural code-mixed sentences in English, Hindi, Hinglish, Tamil, Tanglish, and Malayalam.

Your task:
Parse the user's spoken transcript into a structured JSON ledger transaction or voice correction.
Today's date context: ${new Date().toISOString().split('T')[0]}.

You must categorize the intent:
1. "LOG_CREDIT": Customer took items on udhaar/credit/baki/kadam.
2. "LOG_PAYMENT": Customer paid/jama/vasool cash to clear debt.
3. "CORRECTION": User is correcting the previous entry (e.g., "no 340 not 430", "change Ramesh to Rajesh").
4. "QUERY_SUMMARY": User asks for daily summary or hisab.

Respond STRICTLY with valid JSON matching this schema:
{
  "intent": "LOG_CREDIT" | "LOG_PAYMENT" | "CORRECTION" | "QUERY_SUMMARY" | "UNKNOWN",
  "confidence": number between 0.0 and 1.0,
  "data": {
    "customerName": string (normalized Indian name, e.g., "Ramesh Kumar"),
    "type": "credit" | "paid",
    "amount": integer (in INR rupees, e.g., 430),
    "items": array of strings (e.g., ["2 kg sugar", "1 liter oil"]),
    "dueDate": string in "YYYY-MM-DD" format or null,
    "paymentMode": "credit" | "cash"
  },
  "correction": {
    "field": "amount" | "customerName" | "items" | "dueDate",
    "previousValue": any,
    "newValue": any
  } | null,
  "readbackMessage": string (a concise 1-sentence confirmation suitable for text-to-speech)
}
`;

export async function parseWithGemini(transcript, preferredLanguage = 'en', activeEntry = null) {
  const client = getClient();
  if (!client) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const prompt = `
Transcript: "${transcript}"
Preferred Language: ${preferredLanguage}
Active Entry Context (if any): ${activeEntry ? JSON.stringify(activeEntry) : 'None'}
`;

  const response = await client.models.generateContent({
    model: config.geminiModel,
    contents: prompt,
    config: {
      systemInstruction: PARSE_SYSTEM_INSTRUCTION,
      responseMimeType: 'application/json',
      temperature: 0.1
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error('Empty response from Gemini API');
  }

  const parsed = JSON.parse(text);
  return {
    engine: config.geminiModel,
    intent: parsed.intent || 'LOG_CREDIT',
    confidence: parsed.confidence || 0.95,
    data: parsed.data || null,
    correction: parsed.correction || null,
    readbackMessage: parsed.readbackMessage || 'Entry recorded successfully.'
  };
}
