/**
 * Date utility helpers for parsing relative dates and Indian multilingual weekday terms.
 */

const WEEKDAYS = {
  // English
  sunday: 0, sun: 0,
  monday: 1, mon: 1,
  tuesday: 2, tue: 2,
  wednesday: 3, wed: 3,
  thursday: 4, thu: 4,
  friday: 5, fri: 5,
  saturday: 6, sat: 6,

  // Hindi / Hinglish
  ravivar: 0, itwar: 0,
  somwar: 1, peer: 1,
  mangalwar: 2, mangal: 2,
  budhwar: 3, budh: 3,
  guruwar: 4, brihaspati: 4, veera: 4,
  shukrawar: 5, shukra: 5, jumma: 5,
  shaniwar: 6, shani: 6, sanichar: 6,

  // Tamil / Tanglish
  nyaayiru: 0, gnyayiru: 0,
  thingal: 1,
  chevvai: 2, sevvaai: 2,
  budhan: 3, pudhan: 3,
  viyazhan: 4, vyazhan: 4,
  velli: 5,
  sani: 6,

  // Malayalam / Manglish
  nhaayar: 0,
  thinkal: 1,
  chovva: 2,
  budhan_ml: 3,
  vyazham: 4,
  velli_ml: 5,
  sani_ml: 6
};

/**
 * Returns YYYY-MM-DD string from a Date object.
 */
export function formatISODate(date = new Date()) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formats date into Indian DD/MM/YYYY format.
 */
export function formatIndianDate(date = new Date()) {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Resolves a target weekday relative to reference date.
 * If target day <= reference day, returns date in next week (or offset days ahead).
 */
export function getNextWeekdayDate(targetDayIndex, isNextWeek = false, refDate = new Date()) {
  const result = new Date(refDate);
  const currentDay = result.getDay();
  let daysToAdd = (targetDayIndex - currentDay + 7) % 7;

  if (daysToAdd === 0 || isNextWeek) {
    daysToAdd += 7;
  }

  result.setDate(result.getDate() + daysToAdd);
  return formatISODate(result);
}

/**
 * Parses natural date phrases from Indian speech in English, Hinglish, Tanglish, and Manglish.
 * E.g., "due Friday", "due next week", "kal tak", "naale", "adutha vaaram", "in 3 days", "3 din me".
 */
export function parseRelativeDueDate(text, refDate = new Date()) {
  if (!text || typeof text !== 'string') return null;
  const lower = text.toLowerCase().trim();

  // "today", "aaj", "innu", "indru"
  if (/\b(today|aaj|innu|indru)\b/.test(lower)) {
    return formatISODate(refDate);
  }

  // "tomorrow", "kal", "naale", "naalai"
  if (/\b(tomorrow|kal(?:\s+tak)?|naale|naalai)\b/.test(lower)) {
    const d = new Date(refDate);
    d.setDate(d.getDate() + 1);
    return formatISODate(d);
  }

  // "day after tomorrow", "parson", "matannal", "naalaikazhithu"
  if (/\b(day\s+after\s+tomorrow|parson|matannal|naalaikazhithu)\b/.test(lower)) {
    const d = new Date(refDate);
    d.setDate(d.getDate() + 2);
    return formatISODate(d);
  }

  // "in X days", "X din me", "X days later", "X naalil"
  const inDaysMatch = lower.match(/\b(?:in\s+)?(\d+)\s*(?:days?|din|naal|dias)(?:\s*(?:me|later|kazhinju|kulla))?\b/);
  if (inDaysMatch && inDaysMatch[1]) {
    const days = parseInt(inDaysMatch[1], 10);
    if (!isNaN(days) && days > 0 && days <= 90) {
      const d = new Date(refDate);
      d.setDate(d.getDate() + days);
      return formatISODate(d);
    }
  }

  // "next week", "agle hafte", "adutha vaaram", "adutha aazhcha"
  if (/\b(next\s+week|agle\s+hafte|adutha\s+vaaram|adutha\s+aazhcha)\b/.test(lower)) {
    const d = new Date(refDate);
    d.setDate(d.getDate() + 7);
    return formatISODate(d);
  }

  // "in 2 weeks", "do hafte me"
  if (/\b(?:2|two)\s*(?:weeks?|hafte|vaaram)\b/.test(lower)) {
    const d = new Date(refDate);
    d.setDate(d.getDate() + 14);
    return formatISODate(d);
  }

  // "month end", "mahine ke aakhri me"
  if (/\b(month\s*end|mahina\s+aakhri|maasam\s+avasaanam)\b/.test(lower)) {
    const d = new Date(refDate.getFullYear(), refDate.getMonth() + 1, 0);
    return formatISODate(d);
  }

  // Check for weekday names with optional "next / agle / adutha"
  const isNext = /\b(next|agle|adutha)\b/.test(lower);

  for (const [key, dayIndex] of Object.entries(WEEKDAYS)) {
    const cleanKey = key.replace(/_(?:ml|ta)$/, '');
    const regex = new RegExp(`\\b(?:due\\s+|tak\\s+|on\\s+)?(?:${cleanKey})\\b`, 'i');
    if (regex.test(lower)) {
      return getNextWeekdayDate(dayIndex, isNext, refDate);
    }
  }

  return null;
}
