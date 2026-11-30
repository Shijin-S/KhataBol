import { formatIndianDate } from '../utils/dateUtils.js';

export const REMINDER_TEMPLATES = {
  en: ({ customerName, amount, dueDate, shopName = 'Apna Kirana Store' }) => {
    const dueStr = dueDate ? ` due by ${formatIndianDate(dueDate)}` : '';
    return `Namaste ${customerName} ji, your pending balance at ${shopName} is ₹${amount.toLocaleString('en-IN')}${dueStr}. Kindly clear the payment at your earliest convenience. Thank you!`;
  },

  hi: ({ customerName, amount, dueDate, shopName = 'अपना किराना स्टोर' }) => {
    const dueStr = dueDate ? ` जो ${formatIndianDate(dueDate)} तक देय है` : '';
    return `नमस्ते ${customerName} जी, ${shopName} में आपका कुल उधार ₹${amount.toLocaleString('en-IN')}${dueStr} है। कृपया समय पर भुगतान करने की कृपा करें। धन्यवाद!`;
  },

  ta: ({ customerName, amount, dueDate, shopName = 'நமது மளிகை கடை' }) => {
    const dueStr = dueDate ? ` (${formatIndianDate(dueDate)} க்குள் செலுத்த வேண்டும்)` : '';
    return `வணக்கம் ${customerName} அவர்களே, ${shopName} கடைக்கு நீங்கள் செலுத்த வேண்டிய பாக்கி தொகை ₹${amount.toLocaleString('en-IN')}${dueStr}. தயவுசெய்து விரைவில் செலுத்தவும். நன்றி!`;
  },

  ml: ({ customerName, amount, dueDate, shopName = 'നമ്മുടെ പലചരക്ക് കട' }) => {
    const dueStr = dueDate ? ` (${formatIndianDate(dueDate)}-ന് മുൻപായി നൽകേണ്ടത്)` : '';
    return `നമസ്കാരം ${customerName}, ${shopName}-ൽ നിന്നുള്ള നിങ്ങളുടെ കുടിശ്ശിക തുക ₹${amount.toLocaleString('en-IN')} ആണ്${dueStr}. ദയവായി ഈ തുക എത്രയും വേഗം നൽകി സഹായിക്കുമല്ലോ. നന്ദി!`;
  }
};

/**
 * Normalizes phone number into WhatsApp international format without '+' or spaces.
 * E.g., "+919876543210" -> "919876543210"
 */
export function normalizePhoneForWhatsApp(phone) {
  if (!phone) return '';
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

/**
 * Generates structured reminder details and direct WhatsApp launch URL.
 */
export function generateWhatsAppReminder({ customer, language = 'en', shopName }) {
  const selectedLang = ['en', 'hi', 'ta', 'ml'].includes(language) ? language : (customer.preferredLanguage || 'en');
  const templateFn = REMINDER_TEMPLATES[selectedLang] || REMINDER_TEMPLATES.en;

  const messageText = templateFn({
    customerName: customer.name,
    amount: customer.totalBalance,
    dueDate: customer.transactions?.[0]?.dueDate || null,
    shopName: shopName || 'KhataBol Store'
  });

  const normalizedPhone = normalizePhoneForWhatsApp(customer.phone);
  const encodedText = encodeURIComponent(messageText);

  const whatsappUrl = normalizedPhone
    ? `https://wa.me/${normalizedPhone}?text=${encodedText}`
    : `https://wa.me/?text=${encodedText}`;

  return {
    customerId: customer.id,
    customerName: customer.name,
    amountDue: customer.totalBalance,
    language: selectedLang,
    phone: customer.phone,
    normalizedPhone,
    messageText,
    whatsappUrl
  };
}
