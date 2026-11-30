import React, { useState, useEffect } from 'react';
import { useKhata } from '../context/KhataContext';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import { SummaryResponse, SupportedLanguage } from '../types/khata';
import { formatINR, formatDate, formatPhone } from '../utils/formatters';
import {
  X,
  Volume2,
  VolumeX,
  RotateCcw,
  TrendingUp,
  ArrowDownCircle,
  ArrowUpCircle,
  Users,
  AlertTriangle,
  Calendar,
  Sparkles,
} from 'lucide-react';

interface SummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCustomerReminder?: (customerId: string) => void;
}

const SUMMARY_LANGUAGES: { code: SupportedLanguage; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'ml', label: 'മലയാളം' },
];

export const SummaryModal: React.FC<SummaryModalProps> = ({ isOpen, onClose }) => {
  const { preferredLanguage } = useKhata();
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>(preferredLanguage);
  const [summaryData, setSummaryData] = useState<SummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const { isSpeaking, speak, stop, replay } = useTextToSpeech(selectedLang);

  useEffect(() => {
    setSelectedLang(preferredLanguage);
  }, [preferredLanguage]);

  useEffect(() => {
    if (!isOpen) return;

    let mounted = true;
    const fetchSummary = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/summary');
        if (!res.ok) throw new Error('Failed to load summary');
        const data: SummaryResponse = await res.json();
        if (mounted) {
          setSummaryData(data);
        }
      } catch (err: any) {
        if (mounted) setError(err.message || 'Error loading summary');
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    fetchSummary();

    return () => {
      mounted = false;
      stop();
    };
  }, [isOpen, stop]);

  if (!isOpen) return null;

  const currentSpeechText = summaryData?.speechSummary?.[selectedLang] || '';

  const handleReadAloud = () => {
    if (isSpeaking) {
      stop();
    } else if (currentSpeechText) {
      speak(currentSpeechText, selectedLang);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-obsidian-card border border-obsidian-border rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative">
        {/* Modal Header */}
        <div className="p-5 border-b border-obsidian-border flex items-center justify-between sticky top-0 bg-obsidian-card/95 backdrop-blur z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-neon-cyan/10 border border-neon-cyan/30 flex items-center justify-center text-neon-cyan">
              <Sparkles className="w-5 h-5 text-neon-cyan" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Daily Khata Summary & Analytics
              </h2>
              {summaryData?.date && (
                <p className="text-xs text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-neon-cyan" />
                  Date: {formatDate(summaryData.date)}
                </p>
              )}
            </div>
          </div>

          <button
            onClick={() => {
              stop();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-obsidian-surface transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-6">
          {isLoading ? (
            <div className="py-12 text-center text-slate-400 animate-pulse">
              Aggregating today's transactions...
            </div>
          ) : error ? (
            <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-sm">
              {error}
            </div>
          ) : summaryData ? (
            <>
              {/* Daily Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-obsidian-surface border border-obsidian-border rounded-xl p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-rose-400 font-medium">
                    <ArrowUpCircle className="w-3.5 h-3.5" />
                    Credit Given
                  </div>
                  <div className="text-lg font-mono font-bold text-rose-400">
                    {formatINR(summaryData.metrics.totalCreditGiven)}
                  </div>
                </div>

                <div className="bg-obsidian-surface border border-obsidian-border rounded-xl p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                    <ArrowDownCircle className="w-3.5 h-3.5" />
                    Cash Collected
                  </div>
                  <div className="text-lg font-mono font-bold text-emerald-400">
                    {formatINR(summaryData.metrics.totalCashCollected)}
                  </div>
                </div>

                <div className="bg-obsidian-surface border border-obsidian-border rounded-xl p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-amber-400 font-medium">
                    <TrendingUp className="w-3.5 h-3.5" />
                    Net Udhaar Change
                  </div>
                  <div className="text-lg font-mono font-bold text-amber-300">
                    {formatINR(summaryData.metrics.netUdhaarChange)}
                  </div>
                </div>

                <div className="bg-obsidian-surface border border-obsidian-border rounded-xl p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-neon-cyan font-medium">
                    <Users className="w-3.5 h-3.5" />
                    Active Debtors
                  </div>
                  <div className="text-lg font-mono font-bold text-white">
                    {summaryData.metrics.activeDebtorsCount}
                  </div>
                </div>
              </div>

              {/* Audio Readback Section */}
              <div className="bg-gradient-to-r from-obsidian-surface to-obsidian-card border border-neon-cyan/40 rounded-xl p-4 space-y-3 shadow-neon-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-neon-cyan" />
                    <span className="text-xs font-bold uppercase tracking-wider text-neon-cyan">
                      Spoken Audio Briefing (SpeechSynthesis)
                    </span>
                  </div>

                  {/* Language switch for speech */}
                  <div className="flex items-center gap-1 bg-obsidian-dark border border-obsidian-border rounded-lg p-0.5">
                    {SUMMARY_LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setSelectedLang(lang.code);
                          stop();
                        }}
                        className={`px-2 py-0.5 text-xs font-semibold rounded ${
                          selectedLang === lang.code
                            ? 'bg-neon-cyan text-obsidian'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Localized Script Quote */}
                <div className="bg-obsidian-dark/70 rounded-lg p-3 text-sm text-slate-200 border border-obsidian-border/50 italic font-serif leading-relaxed">
                  "{currentSpeechText}"
                </div>

                {/* Read Aloud Action Controls */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={handleReadAloud}
                    className={`px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-2 transition-all ${
                      isSpeaking
                        ? 'bg-rose-500 text-white shadow-lg animate-pulse'
                        : 'bg-neon-cyan text-obsidian hover:bg-neon-cyanHover shadow-neon-sm'
                    }`}
                  >
                    {isSpeaking ? (
                      <>
                        <VolumeX className="w-4 h-4" />
                        <span>Stop Audio</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4" />
                        <span>Read Summary Aloud</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={replay}
                    disabled={!currentSpeechText}
                    className="p-2 rounded-lg bg-obsidian-surface hover:bg-obsidian-hover border border-obsidian-border text-slate-300 hover:text-white text-xs disabled:opacity-40"
                    title="Replay Voice Summary"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Top Debtors Section */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 uppercase tracking-wide">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  Top Pending Debtors
                </div>

                <div className="space-y-2">
                  {summaryData.topDebtors && summaryData.topDebtors.length > 0 ? (
                    summaryData.topDebtors.map((debtor) => (
                      <div
                        key={debtor.id}
                        className="bg-obsidian-surface border border-obsidian-border rounded-xl p-3 flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-white text-sm">{debtor.name}</div>
                          <div className="text-slate-400 mt-0.5">
                            {formatPhone(debtor.phone)} • Language:{' '}
                            <span className="uppercase text-slate-300">
                              {debtor.preferredLanguage}
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-xs text-slate-400">Balance Due</div>
                          <div className="font-mono font-bold text-amber-400 text-base">
                            {formatINR(debtor.balance)}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-slate-400 italic">No debtors at this time.</div>
                  )}
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};
