# KhataBol (खाताबोल)
> **Voice-First Digital Khata & Unpaid Credit Recovery Assistant**  
> Scaler × Wispr Flow Hackathon (Round 2) Submission

KhataBol is a voice-first ledger tailored for Indian small shopkeepers (kirana store owners, mechanics, tailors, vendors) speaking regional languages and code-mixed dialects (Hinglish, Manglish, Tanglish). It allows merchants to log credit/cash transactions with spoken commands, voice-correct entries in real time, listen to daily audio summaries in their native language, and generate 1-click WhatsApp payment recovery links.

---

## Key Features

1. **Voice Transaction Logging:** Speaks naturally (e.g., *"Ramesh took 2 kg sugar and 1 liter oil on credit, 430 rupees total, due Friday"* or *"Suresh paid 500 cash"*). Extracts customer name, item breakdown, amount, transaction type (`credit` vs. `paid`), and relative due dates.
2. **Instant Voice Corrections:** Correct recent or active transactions with phrases like *"No, 340 not 430"* or *"Change Ramesh to Rajesh"*.
3. **Daily Summary Read-Aloud:** Real-time calculation of total credit given, total cash collected, net balance, and pending debtor rankings with native `speechSynthesis` playback in English, Hindi, Malayalam, and Tamil.
4. **Auto-Written WhatsApp Recovery Reminders:** Generates polite, culturally nuanced payment recovery notices in the customer's preferred language with pre-filled `https://wa.me/` links.
5. **Zero-Key Boot & Dual-Mode Engine:** Runs out-of-the-box without requiring any API keys using a 400+ line deterministic local NLP/regex parser. Seamlessly transitions to `gemini-2.5-flash` when `GEMINI_API_KEY` is supplied.
6. **Unified Single-Port Deployment:** Express backend compiles and serves the React SPA directly on port `3000` with zero multi-port confusion or CORS friction.

---

## Quick Start (Zero-Key Boot)

### Option 1: Docker (Recommended)
```bash
# Build and run the single-port unified container
docker compose up --build

# Open in browser:
http://localhost:3000
```
> The application starts immediately in **Local Smart-Parser Mode** without a `.env` file or Gemini key.

### Option 2: Local Development
```bash
# 1. Install root dependencies
npm install

# 2. Start server
npm run dev:server

# 3. In another terminal, start client (or build client for single-port testing)
cd client
npm install
npm run dev
```

---

## Voice Test Phrases

### 1. Credit Logging (Hinglish / English)
- *"Ramesh took 2 kg sugar and 1 liter oil on credit, 430 rupees total, due Friday"*
- *"Rajesh ko 3 packet doodh aur 1 bread udhaar diya, 180 rupay, somwar tak"*
- *"Murugan took 5 kg rice on credit, 250 rupees, due next Monday"*
- *"Anitha took soap and shampoo for 140 rupees on baki"*
- *"George Thomas 2 liter cooking oil credit 320 rupees due next week"*

### 2. Payment Logging (Cash / Vasool)
- *"Suresh paid 500 cash"*
- *"Ramesh ne 300 rupay jama kiya cash"*
- *"Murugan paid 200 rupees cash today"*
- *"Priya paid 400 rupees settled"*

### 3. Voice Corrections
- *"No, 340 not 430"*
- *"Change Ramesh to Rajesh"*
- *"Make amount 280"*
- *"Change items to 1 kg sugar and 2 liter oil"*

---

## API Endpoints

- `GET /api/health` — Container health and active engine mode (`gemini` vs `local_fallback`).
- `POST /api/voice/parse` — Parses speech transcript into structured ledger data.
- `POST /api/voice/correct` — Modifies active entry with voice correction delta.
- `GET /api/ledger` — Fetches all customer ledgers, transaction histories, and balances.
- `POST /api/ledger` — Records a new transaction or creates a customer.
- `GET /api/summary` — Aggregates daily metrics and multi-lingual voice summary scripts.
- `GET /api/reminder/:id?lang=hi|en|ml|ta` — Generates personalized WhatsApp message and deep link.
