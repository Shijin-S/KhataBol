import React from 'react';
import { X, Mic, Edit3, BarChart3, MessageCircle, Volume2, Plus } from 'lucide-react';

interface HelpSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenTutorial: () => void;
}

const QUICK_REF = [
  {
    icon: Mic,
    iconClass: 'text-neon-cyan',
    title: 'Log Credit',
    phrases: [
      '"Ramesh took 2 kg sugar, 430 rupees, due Friday"',
      '"Anitha took soap and shampoo for 140 rupees on baki"',
    ],
  },
  {
    icon: Mic,
    iconClass: 'text-emerald-400',
    title: 'Log Payment',
    phrases: [
      '"Suresh paid 500 cash"',
      '"Ramesh ne 300 rupay jama kiya"',
    ],
  },
  {
    icon: Edit3,
    iconClass: 'text-amber-400',
    title: 'Voice Correction',
    phrases: [
      '"No, 340 not 430"',
      '"Change Ramesh to Rajesh"',
      '"Make amount 280"',
    ],
  },
  {
    icon: BarChart3,
    iconClass: 'text-purple-400',
    title: 'Ask for Summary',
    phrases: [
      '"What is today\'s summary?"',
    ],
  },
];

export const HelpSidebar: React.FC<HelpSidebarProps> = ({ isOpen, onClose, onOpenTutorial }) => {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`fixed top-0 right-0 h-full w-80 bg-obsidian-card border-l border-obsidian-border z-30 flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Quick Reference Guide"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-obsidian-border/60 flex-shrink-0">
          <div>
            <h2 className="text-sm font-bold text-white">Quick Reference</h2>
            <p className="text-[11px] text-slate-400 mt-0.5">Voice command examples</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-obsidian-hover transition-colors"
            aria-label="Close help panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Language Support callout */}
          <div className="bg-neon-cyan/5 border border-neon-cyan/20 rounded-xl p-3">
            <p className="text-xs text-neon-cyan font-semibold mb-1">🌐 Language Support</p>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Speak in <strong className="text-white">English, Hindi, Tamil,</strong> or{' '}
              <strong className="text-white">Malayalam</strong>. Code-switching works too — Hinglish,
              Tanglish, and Manglish are understood natively.
            </p>
          </div>

          {/* Quick reference sections */}
          {QUICK_REF.map((section, si) => {
            const Icon = section.icon;
            return (
              <div key={si}>
                <div className="flex items-center gap-2 mb-2">
                  <Icon className={`w-3.5 h-3.5 ${section.iconClass}`} />
                  <span className="text-xs font-semibold text-slate-200">{section.title}</span>
                </div>
                <div className="space-y-1.5 pl-5">
                  {section.phrases.map((p, pi) => (
                    <div
                      key={pi}
                      className="text-[11px] text-slate-400 bg-obsidian-surface border border-obsidian-border/60 rounded-lg px-3 py-1.5 font-mono leading-relaxed"
                    >
                      {p}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Manual entry note */}
          <div className="border-t border-obsidian-border/50 pt-4">
            <div className="flex items-center gap-2 mb-2">
              <Plus className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs font-semibold text-slate-200">Manual Entry</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed pl-5">
              Use <strong className="text-white">+ New Entry</strong> in the header or the{' '}
              <strong className="text-white">+</strong> icon on any customer row to add transactions
              without speaking.
            </p>
          </div>

          {/* Audio readback note */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Volume2 className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs font-semibold text-slate-200">Audio Confirmation</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed pl-5">
              After each transaction KhataBol speaks a confirmation. Switch the language in the{' '}
              <strong className="text-white">EN / HI / ML / TA</strong> selector in the header.
            </p>
          </div>

          {/* WhatsApp recovery note */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <MessageCircle className="w-3.5 h-3.5 text-green-400" />
              <span className="text-xs font-semibold text-slate-200">WhatsApp Recovery</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed pl-5">
              Click <strong className="text-white">Remind</strong> on any customer row to generate a
              polite, localized WhatsApp payment reminder with a 1-click link.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-obsidian-border/60 flex-shrink-0">
          <button
            onClick={() => { onClose(); onOpenTutorial(); }}
            className="w-full px-4 py-2.5 rounded-lg border border-neon-cyan/40 text-neon-cyan text-xs font-semibold hover:bg-neon-cyan/10 transition-colors"
          >
            Open Step-by-Step Tutorial
          </button>
        </div>
      </aside>
    </>
  );
};
