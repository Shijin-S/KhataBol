# KhataBol (खाताबोल): Project Progress & Engineering Handoff

> **Voice-First Digital Khata & Unpaid Credit Recovery Assistant**  
> Scaler × Wispr Flow Hackathon ("India Runs on Voice" - Round 2)

---

## 1. Project Overview & Submission Deadline

- **Project Name:** KhataBol (खाताबोल)
- **Track / Theme:** Scaler × Wispr Flow Round 2 ("India Runs on Voice")
- **Core Value Proposition:** A voice-first digital ledger (*khata*) and debt recovery system tailored for Indian micro-merchants (kirana stores, mechanics, tailors, food stalls). Solves regional language & code-mixed dictation (Hinglish, Manglish, Tanglish), real-time spoken corrections (*"No, 340 not 430"*), daily audio summaries, and 1-click WhatsApp payment recovery links.
- **Hard Submission Deadline:** **November 30, 2026, 11:59 PM IST**
- **Remote Git Repository:** `https://github.com/Shijin-S/KhataBol.git` (branch: `main`)

### Mandatory Architectural Guardrails
1. **Zero-Key Boot Without `.env`:** The application MUST boot cleanly via `docker compose up --build` on a fresh clone without requiring a `.env` file or `GEMINI_API_KEY`. If `GEMINI_API_KEY` is not present, the app smoothly switches to the custom built-in `localParserEngine.js` and displays a visual indicator: `"GEMINI_API_KEY not set — Running in Local Smart-Parser Mode"`.
2. **Single Exposed App Port (`3000:3000`):** In `docker-compose.yml`, bind exactly `3000:3000`. The Express server on port `3000` serves the compiled React production assets (`client/dist`) and API routes (`/api/*`) in one unified container. Evaluators opening `http://localhost:3000` must immediately see the live UI.
3. **Substantial Original Codebase (300+ Lines Requirement):** KhataBol exceeds this requirement with a 400+ line deterministic local NLP/regex parser (`src/services/localParserEngine.js`), multi-lingual reminder generator, atomic storage engine, and upcoming custom React voice components.
4. **Git & Repo Hygiene:** Never stage or commit `.env`, `data/khata.json`, `dist/`, or `node_modules/`. Always track `.env.example`, `data/seed.json`, and keep commits clean and conventional (`feat:`, `fix:`, `docs:`, `chore:`).

---

## 2. Completed Milestones (Phases 1, 2, 3 & 4 — Commits `bc00b9d`, `2ae10da`)

The entire backend, persistence tier, and full React + Vite + Tailwind Obsidian frontend are completely implemented, verified, built, and passing.

### Implemented File Matrix
- `package.json` — Root manifest with `"type": "module"`, `@google/genai` (v3.6.1), `express`, `cors`, `dotenv`, `nodemon`.
- `.env.example` — Reference environment config (`PORT=3000`, `GEMINI_API_KEY=`).
- `.gitignore` — Strictly excludes node_modules, build outputs, `.env`, `khata.json`, and log files.
- `data/seed.json` — 5 realistic Indian shopkeeper customer records across 4 languages (Hindi, Tamil, Malayalam, English).
- `src/config.js` — Configuration loader, paths, and defaults.
- `src/utils/logger.js` — Structured colorized terminal logging.
- `src/utils/dateUtils.js` — ISO date formatting, Indian DD/MM/YYYY formatting, relative date parsers for multi-lingual weekdays (`somwar`, `thingal`, `thinkal`, `kal`, `naale`, `naalai`, `due Friday`).
- `src/services/storageEngine.js` — Atomic JSON file store (`data/khata.json`) with auto-fallback to `data/seed.json`, transaction recording, customer updates, and balance recalculations.
- `src/services/localParserEngine.js` — 400+ lines of deterministic regex/NLP tokenizers handling numerals, Indian denominations (`sau`, `hazaar`, `nooru`, `aayiram`, `1.5k`), units, items, credit vs. paid actions, relative due dates, and voice corrections.
- `src/services/geminiEngine.js` — Cloud AI structured parser invoking `gemini-2.5-flash` via `@google/genai`.
- `src/services/aiOrchestrator.js` — Smart router: dispatches Gemini when key is present; automatically falls back to Local Smart-Parser with zero user interruption.
- `src/services/reminderTemplates.js` — Multi-lingual WhatsApp recovery reminder generator (EN, HI, TA, ML) with `https://wa.me/` deep links.
- `src/routes/health.routes.js` — `GET /api/health`
- `src/routes/voice.routes.js` — `POST /api/voice/parse` & `POST /api/voice/correct`
- `src/routes/ledger.routes.js` — `GET /api/ledger`, `POST /api/ledger`, `POST /api/ledger/reset`
- `src/routes/summary.routes.js` — `GET /api/summary`
- `src/routes/reminder.routes.js` — `GET /api/reminder/:id`
- `src/server.js` — Express HTTP server on port 3000 with static asset hosting (`client/dist`) and SPA routing.
- `tests/test-backend.js` — Comprehensive automated backend test suite.

#### Frontend Matrix (`client/`)
- `client/package.json` — React 18, Vite 6, Tailwind CSS v3, lucide-react, clsx, tailwind-merge.
- `client/vite.config.ts` — Vite config with dev proxy to `:3000` and build output into `dist/`.
- `client/tailwind.config.js` — Deep obsidian palette (`#0c1515`, `#122020`, `#1a3030`, `#00edfe`).
- `client/src/types/khata.ts` — Complete TypeScript contracts for all API routes and data schemas.
- `client/src/utils/formatters.ts` — INR currency formatter (`₹`), DD/MM/YYYY date formatting, phone normalization.
- `client/src/context/KhataContext.tsx` — Central state for customers, health banner, active entry, and language.
- `client/src/hooks/useSpeechRecognition.ts` — Browser Web Speech API (`SpeechRecognition`/`webkitSpeechRecognition`) with regional languages (`en-IN`, `hi-IN`, `ml-IN`, `ta-IN`) and typing/dictation fallback.
- `client/src/hooks/useTextToSpeech.ts` — `window.speechSynthesis` audio readback hook with stop/replay controls.
- `client/src/components/Header.tsx` — KhataBol brand, live engine status banner, language switcher, Daily Summary trigger.
- `client/src/components/VoiceConsole.tsx` — Large pulsing neon cyan mic button, live dictation box, quick test chips, automated commit on `LOG_CREDIT`/`LOG_PAYMENT`, TTS readback, voice correction handler.
- `client/src/components/CorrectionBanner.tsx` — Real-time visual diff banner (`₹430` strikethrough → `₹340` highlighted).
- `client/src/components/LedgerTable.tsx` — Searchable customer accounts, overdue indicators, balance badges, history drawer, and Send Reminder button.
- `client/src/components/SummaryModal.tsx` — Daily metrics card with "Read Summary Aloud" multi-lingual audio briefing.
- `client/src/components/ReminderModal.tsx` — WhatsApp recovery message preview with EN/HI/TA/ML switcher, copy button, and direct `wa.me` launcher.
- `client/src/components/ManualEntryModal.tsx` — Keyboard transaction entry modal.
- `client/dist/` — Production-compiled Vite distribution (`index.html`, `index.js`, `index.css`).

---

### Backend API Contracts & Schemas

#### 1. `GET /api/health`
- **Purpose:** Verifies backend health and signals active parsing mode.
- **Response `200 OK`:**
```json
{
  "status": "healthy",
  "timestamp": "2026-11-30T14:27:02.730Z",
  "mode": "local_fallback" | "gemini",
  "geminiConfigured": false,
  "engineBanner": "GEMINI_API_KEY not set — Running in Local Smart-Parser Mode",
  "recordCount": 5
}
```

#### 2. `POST /api/voice/parse`
- **Purpose:** Parses spoken transcript into structured transaction intent.
- **Request Body:**
```json
{
  "transcript": "Ramesh took 2 kg sugar and 1 liter oil on credit, 430 rupees total, due Friday",
  "preferredLanguage": "en",
  "activeEntry": null,
  "commit": false
}
```
- **Response `200 OK`:**
```json
{
  "success": true,
  "engine": "local-smart-parser" | "gemini-2.5-flash",
  "intent": "LOG_CREDIT" | "LOG_PAYMENT" | "CORRECTION" | "QUERY_SUMMARY",
  "confidence": 0.98,
  "data": {
    "customerName": "Ramesh",
    "type": "credit",
    "amount": 430,
    "items": ["2 kg sugar", "1 liter oil"],
    "dueDate": "2026-12-04",
    "paymentMode": "credit"
  },
  "readbackMessage": "Noted. Added credit of 430 rupees for Ramesh for 2 kg sugar and 1 liter oil, due by 04/12/2026.",
  "committedRecord": null
}
```

#### 3. `POST /api/voice/correct`
- **Purpose:** Adjusts active or recent transaction fields via speech.
- **Request Body:**
```json
{
  "transcript": "No, 340 not 430",
  "activeEntry": {
    "id": "tx_101",
    "customerName": "Ramesh",
    "amount": 430,
    "type": "credit",
    "items": ["2 kg sugar", "1 liter oil"],
    "dueDate": "2026-12-04"
  }
}
```
- **Response `200 OK`:**
```json
{
  "success": true,
  "engine": "local-smart-parser",
  "appliedCorrection": {
    "field": "amount",
    "previousValue": 430,
    "newValue": 340
  },
  "updatedEntry": {
    "id": "tx_101",
    "customerName": "Ramesh",
    "amount": 340,
    "type": "credit",
    "items": ["2 kg sugar", "1 liter oil"],
    "dueDate": "2026-12-04"
  },
  "readbackMessage": "Corrected. Amount updated to 340 rupees."
}
```

#### 4. `GET /api/ledger`
- **Purpose:** Retrieves all customers, balances, and transaction histories.
- **Response `200 OK`:**
```json
{
  "success": true,
  "count": 5,
  "totalOutstanding": 7240,
  "customers": [
    {
      "id": "cust_1",
      "name": "Ramesh Kumar",
      "phone": "+919876543210",
      "preferredLanguage": "hi",
      "address": "Shop #4, Subhash Nagar, Main Market",
      "totalBalance": 1840,
      "lastTransactionDate": "2026-11-29",
      "transactions": [
        {
          "id": "tx_101",
          "type": "credit",
          "amount": 1200,
          "items": ["10 kg atta", "2 kg sugar"],
          "date": "2026-11-20",
          "dueDate": "2026-11-27",
          "status": "overdue",
          "notes": "Weekly household ration"
        }
      ]
    }
  ]
}
```

#### 5. `POST /api/ledger`
- **Purpose:** Records manual transaction or commits parsed voice data.
- **Request Body:**
```json
{
  "customerName": "Ramesh Kumar",
  "type": "credit",
  "amount": 340,
  "items": ["2 kg sugar", "1 liter oil"],
  "dueDate": "2026-12-04",
  "notes": "Voice logged",
  "preferredLanguage": "hi"
}
```
- **Response `201 Created`:**
```json
{
  "success": true,
  "message": "Transaction recorded successfully",
  "data": {
    "customer": { ... },
    "transaction": { ... }
  }
}
```

#### 6. `GET /api/summary`
- **Purpose:** Daily aggregated metrics with multi-lingual audio read-aloud scripts.
- **Response `200 OK`:**
```json
{
  "success": true,
  "date": "2026-11-30",
  "metrics": {
    "totalCreditGiven": 680,
    "totalCashCollected": 200,
    "netUdhaarChange": 480,
    "activeDebtorsCount": 5
  },
  "topDebtors": [
    {
      "id": "cust_3",
      "name": "George Thomas",
      "phone": "+919447112233",
      "preferredLanguage": "ml",
      "balance": 2450
    }
  ],
  "speechSummary": {
    "en": "Today you gave 680 rupees on credit and collected 200 rupees in cash. George Thomas has the highest pending balance of 2,450 rupees.",
    "hi": "आज आपने ₹680 का उधार दिया और ₹200 नकद वसूल किए। George Thomas का सबसे अधिक ₹2,450 उधार बाकी है।",
    "ta": "இன்று நீங்கள் ₹680 கடன் கொடுத்து, ₹200 ரொக்கம் வசூலித்தீர்கள். George Thomas அதிகபட்சமாக ₹2,450 பாக்கி வைத்துள்ளார்.",
    "ml": "ഇന്ന് നിങ്ങൾ ₹680 കടം നൽകുകയും ₹200 പണമായി വാങ്ങുകയും ചെയ്തു. George Thomas-ന് ₹2,450 കുടിശ്ശികയുണ്ട്."
  }
}
```

#### 7. `GET /api/reminder/:id?lang=hi&shopName=Apna+Kirana`
- **Purpose:** Generates localized WhatsApp debt recovery text and direct `wa.me` deep link.
- **Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "customerId": "cust_1",
    "customerName": "Ramesh Kumar",
    "amountDue": 1840,
    "language": "hi",
    "phone": "+919876543210",
    "normalizedPhone": "919876543210",
    "messageText": "नमस्ते Ramesh Kumar जी, Apna Kirana में आपका कुल उधार ₹1,840 जो 27/11/2026 तक देय है है। कृपया समय पर भुगतान करने की कृपा करें। धन्यवाद!",
    "whatsappUrl": "https://wa.me/919876543210?text=..."
  }
}
```

---

## 3. Remaining Work (To Be Built Next)

### Phase 3: React + Vite + Tailwind Obsidian Frontend (`client/`)
- **Theme Palette:**
  - Background: `#0c1515` (deep obsidian)
  - Card/Panel: `#122020` with `#1a3030` border
  - Accents: `#00edfe` (neon cyan), `#00b8c4` (hover)
  - Text: `#ffffff` primary, `#94a3b8` muted secondary
  - Status Indicators: Emerald `#10b981` (paid), Amber `#f59e0b` (pending/local mode), Rose `#ef4444` (overdue)
- **Key Frontend Modules (`client/src/`):**
  - `Header.tsx`: Displays brand, active Engine Mode badge (`Gemini 2.5 Flash` vs `Local Smart-Parser Mode`), and Language selector (`EN | HI | ML | TA`).
  - `VoiceConsole.tsx`:
    - Large pulsing mic button with Web Speech API integration (`SpeechRecognition` / `webkitSpeechRecognition`).
    - Wispr Flow text dictation input box (manual typing / dictation fallback).
    - Quick-test voice phrase chips (one-click simulation for evaluators).
  - `CorrectionBanner.tsx`:
    - Shows real-time visual diff when a correction is spoken (e.g., strike-through `₹430` $\to$ highlighted `₹340`).
  - `LedgerTable.tsx`: Filterable customer list, search by name/phone, balance badges, and "Send Reminder" button.
  - `KhataContext.tsx`: Manages active ledger state, active transaction, and undo history.
  - `ManualEntryModal.tsx`: Keyboard modal for manual ledger entries.

### Phase 4: Audio Read-Back & WhatsApp Recovery
- `useTextToSpeech.ts`: Browser `window.speechSynthesis` wrapper with language accent binding (`hi-IN`, `ta-IN`, `ml-IN`, `en-IN`).
- `SummaryModal.tsx`: Displays daily credit vs. cash collection card with an interactive "Read Summary Aloud" voice playback button.
- `ReminderModal.tsx`: WhatsApp message preview with copy button and 1-click `https://wa.me/...` launcher.

### Phase 5: Docker Packaging & Fresh-Clone Verification
- `Dockerfile`: Multi-stage build (Node 22 building Vite frontend $\to$ copied into Express server static path).
- `docker-compose.yml`: Binds strictly `3000:3000`.
- Verify zero-key boot on fresh clone without `.env`.

---

## 4. Handoff Instructions for Next AI Session

When starting the next phase, follow these exact steps:

1. **Verify Backend Status:**
   ```bash
   node tests/test-backend.js
   ```
   *Expected output: `=== ALL TESTS PASSED! ===`*

2. **Initialize & Build Client (`client/`):**
   ```bash
   cd client
   cmd /c npm install
   cmd /c npm run build
   ```

3. **Follow Git Automation Rules:**
   - Review [.agents/rules/rules.md](file:///c:/Users/shiji/OneDrive/Desktop/KhataBol/.agents/rules/rules.md).
   - After completing each feature phase, execute:
     ```bash
     git add .
     git commit -m "<type>: <concise description>"
     git push -u origin main
     ```
