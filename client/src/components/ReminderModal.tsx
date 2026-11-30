import React, { useState, useEffect } from 'react';
import { Customer, ReminderResponse, SupportedLanguage } from '../types/khata';
import { formatINR, formatPhone } from '../utils/formatters';
import {
  X,
  MessageCircle,
  Copy,
  Check,
  ExternalLink,
  Share2,
  Globe,
  Loader2,
} from 'lucide-react';

interface ReminderModalProps {
  customer: Customer | null;
  isOpen: boolean;
  onClose: () => void;
}

const REMINDER_LANGUAGES: { code: SupportedLanguage; label: string; native: string }[] = [
  { code: 'hi', label: 'Hindi', native: 'हिंदी' },
  { code: 'en', label: 'English', native: 'English' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം' },
];

export const ReminderModal: React.FC<ReminderModalProps> = ({
  customer,
  isOpen,
  onClose,
}) => {
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>('hi');
  const [reminderData, setReminderData] = useState<ReminderResponse['data'] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (customer?.preferredLanguage && ['en', 'hi', 'ml', 'ta'].includes(customer.preferredLanguage)) {
      setSelectedLang(customer.preferredLanguage as SupportedLanguage);
    }
  }, [customer]);

  useEffect(() => {
    if (!isOpen || !customer) return;

    let mounted = true;
    const fetchReminder = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/reminder/${customer.id}?lang=${selectedLang}`);
        if (!res.ok) throw new Error('Failed to generate reminder message');
        const data: ReminderResponse = await res.json();
        if (mounted && data.success) {
          setReminderData(data.data);
        }
      } catch (err: any) {
        if (mounted) setError(err.message || 'Error generating reminder');
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    fetchReminder();

    return () => {
      mounted = false;
    };
  }, [isOpen, customer, selectedLang]);

  if (!isOpen || !customer) return null;

  const handleCopy = async () => {
    if (!reminderData?.messageText) return;
    try {
      await navigator.clipboard.writeText(reminderData.messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      setCopied(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-obsidian-card border border-obsidian-border rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl relative">
        {/* Header */}
        <div className="p-4 border-b border-obsidian-border flex items-center justify-between bg-obsidian-surface">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <MessageCircle className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">WhatsApp Recovery Reminder</h2>
              <p className="text-[11px] text-slate-400">
                1-Click Debt Recovery Notice for {customer.name}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-obsidian-border transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Customer Quick Summary */}
        <div className="px-5 py-3 bg-obsidian-surface/50 border-b border-obsidian-border/60 flex items-center justify-between text-xs">
          <div>
            <div className="font-semibold text-white">{customer.name}</div>
            <div className="text-slate-400">{formatPhone(customer.phone)}</div>
          </div>

          <div className="text-right">
            <div className="text-slate-400 text-[11px]">Outstanding Due</div>
            <div className="text-amber-400 font-mono font-bold text-sm">
              {formatINR(customer.totalBalance)}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          {/* Language Switcher */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-neon-cyan" />
              <span>Select Recovery Language:</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {REMINDER_LANGUAGES.map((lang) => {
                const isActive = selectedLang === lang.code;
                return (
                  <button
                    key={lang.code}
                    onClick={() => setSelectedLang(lang.code)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all text-center ${
                      isActive
                        ? 'bg-emerald-500 text-obsidian shadow-sm font-bold'
                        : 'bg-obsidian-surface text-slate-400 hover:text-white border border-obsidian-border'
                    }`}
                  >
                    <div>{lang.label}</div>
                    <div className="text-[10px] opacity-80">{lang.native}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* WhatsApp Message Preview Box */}
          <div className="space-y-1.5">
            <div className="text-xs text-slate-400 flex items-center justify-between">
              <span>Message Preview:</span>
              <span className="text-[10px] text-emerald-400 font-medium">
                Regional Template ({selectedLang.toUpperCase()})
              </span>
            </div>

            <div className="bg-[#0b141a] border border-[#222d34] rounded-xl p-4 text-xs md:text-sm text-[#e9edef] leading-relaxed relative min-h-[110px] font-sans shadow-inner">
              {isLoading ? (
                <div className="flex items-center justify-center py-6 text-slate-400 gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                  <span>Drafting localized message...</span>
                </div>
              ) : error ? (
                <div className="text-rose-400 text-xs py-4">{error}</div>
              ) : (
                <div className="whitespace-pre-wrap">{reminderData?.messageText}</div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 pt-2">
            {/* Copy Button */}
            <button
              onClick={handleCopy}
              disabled={isLoading || !reminderData?.messageText}
              className="flex-1 py-2.5 px-3 rounded-xl border border-obsidian-border bg-obsidian-surface hover:bg-obsidian-hover text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all disabled:opacity-40"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400 font-bold">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Text</span>
                </>
              )}
            </button>

            {/* Direct WhatsApp launcher */}
            {reminderData?.whatsappUrl ? (
              <a
                href={reminderData.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <Share2 className="w-4 h-4" />
                <span>Open in WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
              </a>
            ) : (
              <button
                disabled
                className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600/50 text-white/50 text-xs font-bold flex items-center justify-center gap-2 cursor-not-allowed"
              >
                <span>Open in WhatsApp</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
