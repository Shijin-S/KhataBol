import React from 'react';
import { useKhata } from '../context/KhataContext';
import { SupportedLanguage } from '../types/khata';
import { Mic, BarChart3, Plus, Sparkles, Cpu, BookOpen, HelpCircle } from 'lucide-react';

interface HeaderProps {
  onOpenSummary: () => void;
  onOpenManualEntry: () => void;
  onOpenTutorial: () => void;
  onToggleHelp: () => void;
  isHelpOpen: boolean;
}

const LANGUAGES: { code: SupportedLanguage; label: string; native: string }[] = [
  { code: 'en', label: 'EN', native: 'English' },
  { code: 'hi', label: 'HI', native: 'हिंदी' },
  { code: 'ml', label: 'ML', native: 'മലയാളം' },
  { code: 'ta', label: 'TA', native: 'தமிழ்' },
];

export const Header: React.FC<HeaderProps> = ({ onOpenSummary, onOpenManualEntry, onOpenTutorial, onToggleHelp, isHelpOpen }) => {
  const { health, preferredLanguage, setPreferredLanguage } = useKhata();

  const isGemini = health?.mode === 'gemini';
  const engineBanner = health?.engineBanner || 'Local Smart-Parser Mode Active';

  return (
    <header className="border-b border-obsidian-border bg-obsidian-surface/90 backdrop-blur sticky top-0 z-30 px-4 lg:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand & Tagline */}
        <div className="flex items-center gap-3.5 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-cyan/20 to-teal-500/10 border border-neon-cyan/40 flex items-center justify-center text-neon-cyan shadow-neon-sm">
              <Mic className="w-5 h-5 text-neon-cyan animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                  KhataBol <span className="text-neon-cyan font-normal text-base">(खाताबोल)</span>
                </h1>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30">
                  Voice Khata
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Voice-First Digital Ledger & Unpaid Credit Recovery
              </p>
            </div>
          </div>

          {/* Mobile Quick Action Buttons */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={onOpenSummary}
              className="p-2 rounded-lg bg-obsidian-border hover:bg-obsidian-hover text-slate-200 border border-obsidian-border"
              title="Daily Summary"
            >
              <BarChart3 className="w-4 h-4 text-neon-cyan" />
            </button>
            <button
              onClick={onToggleHelp}
              className={`p-2 rounded-lg border ${isHelpOpen ? 'border-neon-cyan/60 bg-neon-cyan/10 text-neon-cyan' : 'bg-obsidian-border border-obsidian-border text-slate-200 hover:bg-obsidian-hover'}`}
              title="Help"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
            <button
              onClick={onOpenManualEntry}
              className="p-2 rounded-lg bg-neon-cyan text-obsidian font-bold"
              title="New Entry"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Engine Status Pill */}
        <div className="flex items-center gap-2 text-xs w-full md:w-auto justify-center">
          <div
            className={`px-3 py-1.5 rounded-full border flex items-center gap-2 transition-colors ${
              isGemini
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-400'
                : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
            }`}
            title={engineBanner}
          >
            {isGemini ? (
              <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
            ) : (
              <Cpu className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span className="font-medium truncate max-w-[280px] sm:max-w-md">
              {isGemini ? 'Gemini 2.5 Flash' : engineBanner}
            </span>
          </div>
        </div>

        {/* Right Actions: Language Switcher & Modals */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          {/* Language Selector */}
          <div className="flex items-center bg-obsidian-dark border border-obsidian-border rounded-lg p-0.5">
            {LANGUAGES.map((lang) => {
              const active = preferredLanguage === lang.code;
              return (
                <button
                  key={lang.code}
                  onClick={() => setPreferredLanguage(lang.code)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                    active
                      ? 'bg-neon-cyan text-obsidian shadow-sm font-bold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-obsidian-surface'
                  }`}
                  title={lang.native}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>

          {/* Desktop Summary, Manual Entry, Tutorial, Help buttons */}
          <div className="hidden md:flex items-center gap-2.5">
            <button
              onClick={onOpenSummary}
              className="px-3.5 py-1.5 rounded-lg border border-obsidian-border bg-obsidian-card hover:bg-obsidian-hover text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <BarChart3 className="w-4 h-4 text-neon-cyan" />
              <span>Daily Summary</span>
            </button>

            <button
              onClick={onOpenTutorial}
              className="px-3.5 py-1.5 rounded-lg border border-obsidian-border bg-obsidian-card hover:bg-obsidian-hover text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-colors shadow-sm"
              title="Step-by-step tutorial"
            >
              <BookOpen className="w-4 h-4 text-purple-400" />
              <span>Tutorial</span>
            </button>

            <button
              onClick={onToggleHelp}
              className={`px-3.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors shadow-sm ${
                isHelpOpen
                  ? 'border-neon-cyan/60 bg-neon-cyan/10 text-neon-cyan'
                  : 'border-obsidian-border bg-obsidian-card hover:bg-obsidian-hover text-slate-200'
              }`}
              title="Quick reference guide"
            >
              <HelpCircle className={`w-4 h-4 ${isHelpOpen ? 'text-neon-cyan' : 'text-slate-400'}`} />
              <span>Help</span>
            </button>

            <button
              onClick={onOpenManualEntry}
              className="px-3.5 py-1.5 rounded-lg bg-neon-cyan hover:bg-neon-cyanHover text-obsidian text-xs font-bold flex items-center gap-1.5 transition-all shadow-neon-sm hover:shadow-neon"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>+ New Entry</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
