/**
 * Local Smart-Parser Engine for KhataBol
 * 
 * Provides robust, deterministic, zero-key NLP parsing for voice transcripts
 * in English, Hinglish, Manglish, and Tanglish.
 * 
 * Capabilities:
 * 1. Intent Classification: LOG_CREDIT, LOG_PAYMENT, CORRECTION, QUERY_SUMMARY
 * 2. Multi-lingual quantity, unit, and item extraction
 * 3. Numerical parsing with Indian denominations (sau, hazaar, nooru, aayiram, k)
 * 4. Relative due date resolver with regional weekday maps
 * 5. Voice correction parser ("No, 340 not 430", "Change Ramesh to Rajesh")
 */

import { parseRelativeDueDate, formatIndianDate } from '../utils/dateUtils.js';

// Multi-lingual vocabulary maps
const CREDIT_KEYWORDS = [
  'credit', 'udhaar', 'udhar', 'baki', 'baaki', 'kadam', 'kadan', 'thanna',
  'koduthu', 'diya', 'de diya', 'khata', 'khate', 'likh lo', 'likho',
  'on credit', 'gave', 'le gaya', 'liya'
];

const PAID_KEYWORDS = [
  'paid', 'pay kiya', 'cash', 'jama', 'jama kiya', 'vasool', 'vasooli',
  'settled', 'aaya', 'aaye', 'thannu', 'vaangiya', 'mila', 'received',
  'cleared', 'de gaya', 'hisab'
];

const CORRECTION_TRIGGERS = [
  'no', 'nahi', 'illa', 'illai', 'change', 'badlo', 'not', 'correction',
  'instead of', 'galti se', 'ki jagah', 'make it', 'make amount'
];

const UNITS = [
  'kg', 'kgs', 'kilo', 'kilos', 'gram', 'grams', 'gm', 'gms', 'g',
  'liter', 'liters', 'litre', 'litres', 'ltr', 'l',
  'packet', 'packets', 'pkt', 'pkts', 'pouch', 'pouches',
  'bottle', 'bottles', 'can', 'cans', 'dabba', 'dabbay', 'box', 'boxes',
  'tray', 'trays', 'piece', 'pieces', 'pc', 'pcs', 'dozen'
];

const NUMBER_WORDS = {
  // English
  one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15,
  sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
  thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
  hundred: 100, thousand: 1000,

  // Hindi / Hinglish
  ek: 1, do: 2, teen: 3, char: 4, paanch: 5,
  chhah: 6, saat: 7, aath: 8, nau: 9, das: 10,
  sau: 100, sauo: 100, hazaar: 1000, hazar: 1000, lakh: 100000,

  // Tamil / Malayalam
  onnu: 1, rendu: 2, moonu: 3, naalu: 4, anju: 5,
  aaru: 6, ezhu: 7, ettu: 8, ompathu: 9, pathu: 10,
  nooru: 100, aayiram: 1000
};

const COMMON_ITEMS = [
  // Staples
  'sugar', 'cheeni', 'shakkar', 'chakkara',
  'oil', 'tel', 'enna', 'mustard oil', 'sunflower oil', 'coconut oil',
  'rice', 'chawal', 'ari', 'ponni rice', 'matta rice', 'basmati',
  'atta', 'wheat', 'gehu', 'maida', 'flour',
  'dal', 'toor dal', 'urad dal', 'moong dal', 'chana dal', 'paruppu',
  'milk', 'doodh', 'paal', 'curd', 'dahi', 'butter', 'paneer', 'cheese',
  'tea', 'chai', 'chaaya', 'coffee', 'coffee powder',
  'salt', 'namak', 'uppu',
  'soap', 'sabun', 'shampoo', 'detergent', 'surf', 'rin',
  'biscuit', 'biscuits', 'bread', 'rusk', 'namkeen', 'chips',
  'eggs', 'anda', 'mutta',
  'coolant', 'engine oil', 'grease', 'lubricant'
];

/**
 * Removes punctuation and converts text to standard lower-case.
 */
function cleanText(text) {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[,\.\?!;:"\(\)\[\]\{\}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extracts numerical monetary amount from transcript with regional denomination support.
 */
export function extractAmount(text) {
  if (!text) return null;
  const cleaned = cleanText(text);

  // Pattern 1: Match currency symbols or abbreviations with digits (e.g., "Rs 430", "430 rupees", "₹430", "430 rs", "430 rupay")
  const directCurrencyMatch = cleaned.match(/(?:rs\.?|inr|rupees?|rupay|roopaye|₹)\s*(\d+(?:\.\d{1,2})?)/i) ||
                             cleaned.match(/(\d+(?:\.\d{1,2})?)\s*(?:rs\.?|inr|rupees?|rupay|roopaye|rooba|rupaayi|r)/i);

  if (directCurrencyMatch && directCurrencyMatch[1]) {
    const val = parseFloat(directCurrencyMatch[1]);
    if (!isNaN(val) && val > 0) return Math.round(val);
  }

  // Pattern 2: Match shorthand Indian multipliers like "1.5k", "2k", "500k"
  const kMultiplierMatch = cleaned.match(/\b(\d+(?:\.\d+)?)\s*k\b/i);
  if (kMultiplierMatch && kMultiplierMatch[1]) {
    const val = parseFloat(kMultiplierMatch[1]) * 1000;
    if (!isNaN(val)) return Math.round(val);
  }

  // Pattern 3: Match compound words like "5 sau", "2 hazaar", "3 nooru", "4 aayiram"
  const multiplierWordMatch = cleaned.match(/\b(\d+)\s*(sau|hazaar|hazar|nooru|aayiram|lakh)\b/i);
  if (multiplierWordMatch) {
    const base = parseInt(multiplierWordMatch[1], 10);
    const unitWord = multiplierWordMatch[2].toLowerCase();
    const mult = NUMBER_WORDS[unitWord] || 1;
    return base * mult;
  }

  // Pattern 4: Standalone digits near total/amount context
  const totalAmountMatch = cleaned.match(/(?:total|amount|baki|jama|diya|paid|rupees?)\s*(?:is|of|hai)?\s*(\d+)/i) ||
                           cleaned.match(/(\d+)\s*(?:total|ka|ki|baki|jama|diya)/i);
  if (totalAmountMatch && totalAmountMatch[1]) {
    const val = parseInt(totalAmountMatch[1], 10);
    if (!isNaN(val) && val > 0) return val;
  }

  // Pattern 5: Look for any isolated 2 to 6 digit integer not representing quantity/units
  const tokens = cleaned.split(/\s+/);
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (/^\d{2,6}$/.test(tok)) {
      const nextTok = tokens[i + 1] || '';
      // Exclude if followed by a unit (e.g., "10 kg", "2 liter")
      if (!UNITS.includes(nextTok)) {
        return parseInt(tok, 10);
      }
    }
  }

  return null;
}

/**
 * Extracts customer name based on syntactic positioning relative to verbs.
 */
export function extractCustomerName(text) {
  if (!text) return 'Customer';
  const raw = text.trim();
  const cleaned = cleanText(raw);

  // Exclude filler command phrases
  const scrubbed = cleaned
    .replace(/\b(?:khata\s+me|likh\s+lo|entry\s+karo|add\s+karo|please|bhaiya|ji)\b/g, '')
    .trim();

  // Pattern 1: Name followed by action verbs like "took", "paid", "gave", "ne", "ko", "se"
  const verbMatch = scrubbed.match(/^([a-z\s]+?)\s+(?:took|takes|paid|gives|gave|ne|ko|se|thannu|koduthu|eduthu|kitta)\b/i);
  if (verbMatch && verbMatch[1]) {
    const candidate = verbMatch[1].trim();
    if (candidate && !['today', 'yesterday', 'tomorrow', 'cash', 'credit'].includes(candidate)) {
      return formatName(candidate);
    }
  }

  // Pattern 2: "Credit to / for / to Ramesh" or "Paid by Ramesh"
  const prepositionMatch = scrubbed.match(/\b(?:for|to|of|by|from)\s+([a-z]+(?:\s+[a-z]+)?)\b/i);
  if (prepositionMatch && prepositionMatch[1]) {
    const candidate = prepositionMatch[1].trim();
    if (!COMMON_ITEMS.includes(candidate) && !UNITS.includes(candidate)) {
      return formatName(candidate);
    }
  }

  // Pattern 3: First 1-2 words if they resemble Indian names
  const tokens = raw.split(/\s+/);
  if (tokens.length > 0) {
    const firstWord = tokens[0].replace(/[^a-zA-Z]/g, '');
    if (firstWord.length >= 3 && !['credit', 'cash', 'paid', 'total', 'no', 'change', 'what'].includes(firstWord.toLowerCase())) {
      let candidate = firstWord;
      if (tokens[1] && /^[A-Z][a-z]+$/.test(tokens[1]) && !['Kumar', 'Singh', 'Bhai', 'Seth', 'Patel', 'Sharma'].includes(tokens[1])) {
        candidate += ` ${tokens[1]}`;
      } else if (tokens[1] && ['kumar', 'singh', 'bhai', 'seth', 'patel', 'sharma', 's', 'thomas'].includes(tokens[1].toLowerCase())) {
        candidate += ` ${tokens[1]}`;
      }
      return formatName(candidate);
    }
  }

  return 'Unknown Customer';
}

function formatName(str) {
  return str
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Extracts purchased item segments and quantities.
 */
export function extractItems(text) {
  if (!text) return [];
  const cleaned = cleanText(text);
  const items = [];

  // Pattern A: Number + Unit + Item (e.g. "2 kg sugar", "1 liter oil", "3 packet doodh")
  const unitRegex = new RegExp(`(\\d+(?:\\.\\d+)?)\\s*(${UNITS.join('|')})\\s+([a-z\\s]+?)(?=(?:\\s+and\\s+|\\s+aur\\s+|\\s+on\\s+|\\s+credit|\\s+cash|\\s+for|\\s*,|\\s*\\d+\\s*(?:rupees?|rs|ka)|$))`, 'gi');
  let match;
  while ((match = unitRegex.exec(cleaned)) !== null) {
    const qty = match[1];
    const unit = match[2];
    const item = match[3].trim();
    if (item && item.length > 1 && !['credit', 'udhaar', 'cash', 'paid'].includes(item)) {
      items.push(`${qty} ${unit} ${item}`);
    }
  }

  // Pattern B: Look for known grocery items directly
  for (const item of COMMON_ITEMS) {
    const itemRegex = new RegExp(`\\b${item}\\b`, 'i');
    if (itemRegex.test(cleaned)) {
      const alreadyCovered = items.some(existing => existing.toLowerCase().includes(item));
      if (!alreadyCovered) {
        // Look if quantity precedes it
        const prefixQtyMatch = cleaned.match(new RegExp(`(\\d+)\\s+(?:packets?|bottles?|kg|liters?)?\\s*${item}`, 'i'));
        if (prefixQtyMatch) {
          items.push(prefixQtyMatch[0].trim());
        } else {
          items.push(item);
        }
      }
    }
  }

  return [...new Set(items)];
}

/**
 * Classifies transaction action (credit vs paid) from speech.
 */
export function classifyTransactionType(text) {
  const cleaned = cleanText(text);

  let creditScore = 0;
  let paidScore = 0;

  for (const kw of CREDIT_KEYWORDS) {
    if (new RegExp(`\\b${kw}\\b`, 'i').test(cleaned)) {
      creditScore += 1;
    }
  }

  for (const kw of PAID_KEYWORDS) {
    if (new RegExp(`\\b${kw}\\b`, 'i').test(cleaned)) {
      paidScore += 1;
    }
  }

  // Strong context boosters
  if (/\b(?:on\s+credit|udhaar\s+pe|baki\s+hai|udhar\s+diya)\b/i.test(cleaned)) creditScore += 2;
  if (/\b(?:cash\s+paid|jama\s+karwaya|settled\s+bill|paid\s+cash)\b/i.test(cleaned)) paidScore += 2;

  if (paidScore > creditScore) return 'paid';
  return 'credit';
}

/**
 * Parses spoken correction phrases.
 * Supports:
 * - "No, 340 not 430"
 * - "Change Ramesh to Rajesh"
 * - "Make amount 500"
 * - "Change item to 1 kg sugar"
 */
export function parseCorrection(transcript, activeEntry = null) {
  const cleaned = cleanText(transcript);
  const isCorrection = CORRECTION_TRIGGERS.some(trigger => new RegExp(`\\b${trigger}\\b`, 'i').test(cleaned));

  if (!isCorrection && !cleaned.startsWith('no') && !cleaned.startsWith('change')) {
    return null;
  }

  // Correction Type 1: Numeric replacement ("no 340 not 430", "340 not 430", "make amount 340")
  const numPairMatch = cleaned.match(/(?:no|nahi|illai)?\s*,?\s*(\d+)\s*(?:not|instead of|ki jagah|alava)\s*(\d+)/i) ||
                       cleaned.match(/(?:not|nahi)\s*(\d+)\s*,?\s*(?:make it|it is|ye)?\s*(\d+)/i);

  if (numPairMatch) {
    const newVal = parseInt(numPairMatch[1], 10);
    const oldVal = parseInt(numPairMatch[2], 10);
    return {
      field: 'amount',
      previousValue: oldVal,
      newValue: newVal,
      readbackMessage: `Corrected. Amount updated to ${newVal} rupees.`
    };
  }

  // Correction Type 2: Direct amount adjustment ("make it 340", "no 340", "amount is 340")
  const singleAmountMatch = cleaned.match(/(?:no|nahi|make it|make amount|change to|it is)\s*(?:rs|rupees?)?\s*(\d+)/i) ||
                            cleaned.match(/^(\d{2,6})$/);
  if (singleAmountMatch) {
    const newVal = parseInt(singleAmountMatch[1], 10);
    return {
      field: 'amount',
      previousValue: activeEntry?.amount || null,
      newValue: newVal,
      readbackMessage: `Corrected. Amount set to ${newVal} rupees.`
    };
  }

  // Correction Type 3: Name replacement ("change Ramesh to Rajesh", "not Ramesh make it Rajesh")
  const nameChangeMatch = cleaned.match(/change\s+([a-z]+)\s+to\s+([a-z]+)/i) ||
                          cleaned.match(/(?:not|nahi)\s+([a-z]+)\s*,?\s*([a-z]+)\s+(?:hai|naam)/i);
  if (nameChangeMatch) {
    const oldName = formatName(nameChangeMatch[1]);
    const newName = formatName(nameChangeMatch[2]);
    return {
      field: 'customerName',
      previousValue: oldName,
      newValue: newName,
      readbackMessage: `Corrected. Customer changed to ${newName}.`
    };
  }

  // Correction Type 4: Items correction ("change items to 2 kg rice", "item is sugar")
  const itemChangeMatch = cleaned.match(/(?:change|update)?\s*items?\s*(?:to|is)\s*(.+)/i);
  if (itemChangeMatch) {
    const rawItems = itemChangeMatch[1].trim();
    const newItems = extractItems(rawItems);
    return {
      field: 'items',
      previousValue: activeEntry?.items || [],
      newValue: newItems.length > 0 ? newItems : [rawItems],
      readbackMessage: `Items updated.`
    };
  }

  return null;
}

/**
 * Checks if transcript is requesting daily summary.
 */
export function isSummaryRequest(transcript) {
  const cleaned = cleanText(transcript);
  return /\b(summary|hisab|hisab kitab|aaj ka summary|today summary|collection|report|daily report)\b/i.test(cleaned);
}

/**
 * Main Deterministic Parser Entry Point.
 */
export function parseVoiceTranscriptLocal(transcript, preferredLanguage = 'en', activeEntry = null) {
  if (!transcript || typeof transcript !== 'string') {
    return {
      engine: 'local-smart-parser',
      intent: 'UNKNOWN',
      confidence: 0.0,
      data: null,
      readbackMessage: 'Could not understand voice input. Please try again.'
    };
  }

  const trimmed = transcript.trim();

  // Check 1: Summary query intent
  if (isSummaryRequest(trimmed)) {
    return {
      engine: 'local-smart-parser',
      intent: 'QUERY_SUMMARY',
      confidence: 0.95,
      data: {},
      readbackMessage: 'Fetching today\'s ledger summary.'
    };
  }

  // Check 2: Correction intent
  const correction = parseCorrection(trimmed, activeEntry);
  if (correction) {
    return {
      engine: 'local-smart-parser',
      intent: 'CORRECTION',
      confidence: 0.92,
      data: correction,
      readbackMessage: correction.readbackMessage
    };
  }

  // Check 3: Standard Transaction Logging (Credit vs. Paid)
  const type = classifyTransactionType(trimmed);
  const amount = extractAmount(trimmed) || 0;
  const customerName = extractCustomerName(trimmed);
  const items = type === 'credit' ? extractItems(trimmed) : [];
  const dueDate = type === 'credit' ? parseRelativeDueDate(trimmed) : null;

  // Confidence calculation based on extracted parameters
  let confidence = 0.5;
  if (amount > 0) confidence += 0.25;
  if (customerName && customerName !== 'Customer' && customerName !== 'Unknown Customer') confidence += 0.15;
  if (items.length > 0) confidence += 0.05;
  if (dueDate) confidence += 0.05;
  confidence = Math.min(0.98, confidence);

  // Generate localized readback confirmation
  let readback = '';
  if (type === 'credit') {
    const itemStr = items.length > 0 ? ` for ${items.join(' and ')}` : '';
    const dueStr = dueDate ? `, due by ${formatIndianDate(dueDate)}` : '';
    readback = `Noted. Added credit of ${amount} rupees for ${customerName}${itemStr}${dueStr}.`;
  } else {
    readback = `Received payment of ${amount} rupees cash from ${customerName}. Balance updated.`;
  }

  return {
    engine: 'local-smart-parser',
    intent: type === 'credit' ? 'LOG_CREDIT' : 'LOG_PAYMENT',
    confidence,
    data: {
      customerName,
      type,
      amount,
      items,
      dueDate,
      paymentMode: type === 'paid' ? 'cash' : 'credit'
    },
    readbackMessage: readback
  };
}
