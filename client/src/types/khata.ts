export type SupportedLanguage = 'en' | 'hi' | 'ml' | 'ta';

export type TransactionType = 'credit' | 'payment';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  items?: string[];
  date: string;
  dueDate?: string;
  status?: 'pending' | 'overdue' | 'settled' | 'paid' | string;
  notes?: string;
  paymentMode?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  preferredLanguage?: SupportedLanguage | string;
  address?: string;
  totalBalance: number;
  lastTransactionDate?: string;
  transactions: Transaction[];
}

export interface HealthResponse {
  status: string;
  timestamp: string;
  mode: 'local_fallback' | 'gemini';
  geminiConfigured: boolean;
  engineBanner: string;
  recordCount: number;
}

export interface LedgerResponse {
  success: boolean;
  count: number;
  totalOutstanding: number;
  customers: Customer[];
}

export interface CreateTransactionRequest {
  customerName: string;
  type: TransactionType;
  amount: number;
  items?: string[];
  dueDate?: string;
  notes?: string;
  preferredLanguage?: SupportedLanguage | string;
}

export interface CreateTransactionResponse {
  success: boolean;
  message: string;
  data: {
    customer: Customer;
    transaction: Transaction;
  };
}

export interface ActiveEntry {
  id?: string;
  customerName: string;
  amount: number;
  type: TransactionType;
  items?: string[];
  dueDate?: string;
  customerId?: string;
  notes?: string;
}

export interface ParsedVoiceData {
  customerName?: string;
  type?: TransactionType;
  amount?: number;
  items?: string[];
  dueDate?: string;
  paymentMode?: string;
}

export interface VoiceParseRequest {
  transcript: string;
  preferredLanguage?: SupportedLanguage;
  activeEntry?: ActiveEntry | null;
  commit?: boolean;
}

export interface VoiceParseResponse {
  success: boolean;
  engine: 'local-smart-parser' | 'gemini-2.5-flash' | string;
  intent: 'LOG_CREDIT' | 'LOG_PAYMENT' | 'CORRECTION' | 'QUERY_SUMMARY' | string;
  confidence: number;
  data: ParsedVoiceData;
  readbackMessage: string;
  committedRecord?: {
    customer: Customer;
    transaction: Transaction;
  } | null;
}

export interface AppliedCorrection {
  field: string;
  previousValue: string | number | string[] | undefined;
  newValue: string | number | string[] | undefined;
}

export interface VoiceCorrectRequest {
  transcript: string;
  activeEntry: ActiveEntry;
}

export interface VoiceCorrectResponse {
  success: boolean;
  engine: string;
  appliedCorrection: AppliedCorrection;
  updatedEntry: ActiveEntry;
  readbackMessage: string;
}

export interface SummaryMetrics {
  totalCreditGiven: number;
  totalCashCollected: number;
  netUdhaarChange: number;
  activeDebtorsCount: number;
}

export interface TopDebtor {
  id: string;
  name: string;
  phone: string;
  preferredLanguage: SupportedLanguage | string;
  balance: number;
}

export interface SpeechSummary {
  en: string;
  hi: string;
  ta: string;
  ml: string;
}

export interface SummaryResponse {
  success: boolean;
  date: string;
  metrics: SummaryMetrics;
  topDebtors: TopDebtor[];
  speechSummary: SpeechSummary;
}

export interface ReminderData {
  customerId: string;
  customerName: string;
  amountDue: number;
  language: SupportedLanguage | string;
  phone: string;
  normalizedPhone: string;
  messageText: string;
  whatsappUrl: string;
}

export interface ReminderResponse {
  success: boolean;
  data: ReminderData;
}
