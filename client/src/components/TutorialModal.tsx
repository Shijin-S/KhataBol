import React, { useState } from 'react';
import {
  X,
  Mic,
  CheckCircle2,
  MessageCircle,
  BarChart3,
  ArrowRight,
  Edit3,
  Volume2,
} from 'lucide-react';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    icon: Mic,
    color: 'neon-cyan',
    iconClass: 'text-neon-cyan',
    bgClass: 'bg-neon-cyan/10 border-neon-cyan/30',
    title: 'Log a Transaction by Voice',
    description:
      'Tap the mic and speak naturally in English, Hindi, Tamil, or Malayalam. KhataBol understands mixed dialects (Hinglish, Tanglish, Manglish).',
    examples: [
      '"Ramesh took 2 kg sugar on credit, 430 rupees, due Friday"',
      '"Rajesh ko 3 packet doodh udhaar diya, 180 rupay, somwar tak"',
      '"Murugan paid 500 cash today"',
    ],
  },
  {
    icon: Edit3,
    color: 'amber',
    iconClass: 'text-amber-400',
    bgClass: 'bg-amber-500/10 border-amber-500/30',
    title: 'Correct Entries Instantly by Voice',
    description:
      'If the AI misheard an amount or name, just say the correction while the entry is still active. No forms needed.',
    examples: [
      '"No, 340 not 430"',
      '"Change Ramesh to Rajesh"',
      '"Make amount 280"',
    ],
  },
  {
    icon: BarChart3,
    color: 'emerald',
    iconClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500/10 border-emerald-500/30',
    title: 'Hear Your Daily Summary',
    description:
      'Click "Daily Summary" in the header or ask by voice. KhataBol reads aloud total credit given, cash collected, and top debtors in your chosen language.',
    examples: [
      '"What is today\'s summary?"',
      'Or click Daily Summary in the top bar',
    ],
  },
  {
    icon: MessageCircle,
    color: 'green',
    iconClass: 'text-green-400',
    bgClass: 'bg-green-500/10 border-green-500/30',
    title: 'Send WhatsApp Payment Reminders',
    description:
      'Click "Remind" on any customer row in the ledger. KhataBol generates a polite, culturally-aware message in the customer\'s language with a 1-click WhatsApp link.',
    examples: [
      'Hindi: "नमस्ते Ramesh जी, आपका उधार ₹1,840 बाकी है…"',
      'Malayalam: "Ramesh-ന് ₹2,450 കുടിശ്ശികയുണ്ട്…"',
    ],
  },
  {
    icon: Volume2,
    color: 'purple',
    iconClass: 'text-purple-400',
    bgClass: 'bg-purple-500/10 border-purple-500/30',
    title: 'Audio Read-Back',
    description:
      'After every transaction, KhataBol speaks a confirmation in your chosen language. Use the replay button to hear it again. Switch language in the top-right selector.',
    examples: [
      'Select EN / HI / ML / TA in the top header',
      'Replay icon replays the last spoken confirmation',
    ],
  },
  {
    icon: CheckCircle2,
    color: 'neon-cyan',
    iconClass: 'text-neon-cyan',
    bgClass: 'bg-neon-cyan/10 border-neon-cyan/30',
    title: 'Manual Ledger Entries',
    description:
      'Use "+ New Entry" in the header or the "+" icon on any customer row to add transactions without speaking — useful for existing customers or bulk corrections.',
    examples: ['Click "+ New Entry" in the top-right', 'Click "+" icon on any customer card in the ledger'],
  },
];

export const TutorialModal: React.FC<TutorialModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(0);

  if (!isOpen) return null;

  const current = STEPS[step];
  const Icon = current.icon;
  const isLast = step === STEPS.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="KhataBol Tutorial"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal panel */}
      <div className="relative w-full max-w-lg bg-obsidian-card border border-obsidian-border rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-obsidian-border/60">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              How to Use KhataBol
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Step {step + 1} of {STEPS.length}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-obsidian-hover transition-colors"
            aria-label="Close tutorial"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step progress dots */}
        <div className="flex gap-1.5 px-6 pt-4">
          {STEPS.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === step
                  ? 'bg-neon-cyan w-6'
                  : i < step
                  ? 'bg-neon-cyan/40 w-3'
                  : 'bg-obsidian-border w-3'
              }`}
              aria-label={`Go to step ${i + 1}`}
            />
          ))}
        </div>

        {/* Step content */}
        <div className="px-6 py-5 flex-1 min-h-[260px]">
          <div
            className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-4 ${current.bgClass}`}
          >
            <Icon className={`w-6 h-6 ${current.iconClass}`} />
          </div>

          <h3 className="text-base font-semibold text-white mb-2">{current.title}</h3>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">{current.description}</p>

          <div className="space-y-2">
            {current.examples.map((ex, i) => (
              <div
                key={i}
                className="flex items-start gap-2 bg-obsidian-surface border border-obsidian-border rounded-lg px-3 py-2 text-xs text-slate-300 font-mono"
              >
                <span className="text-neon-cyan mt-0.5 flex-shrink-0">▸</span>
                <span>{ex}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer navigation */}
        <div className="px-6 pb-5 pt-2 border-t border-obsidian-border/60 flex items-center justify-between gap-3">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-obsidian-hover transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            ← Back
          </button>

          <button
            onClick={onClose}
            className="text-xs text-slate-500 hover:text-slate-300 transition-colors underline underline-offset-2"
          >
            Skip tutorial
          </button>

          {isLast ? (
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-lg bg-neon-cyan hover:bg-neon-cyanHover text-obsidian text-sm font-bold flex items-center gap-2 transition-all shadow-neon-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              Get Started
            </button>
          ) : (
            <button
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              className="px-5 py-2 rounded-lg bg-neon-cyan hover:bg-neon-cyanHover text-obsidian text-sm font-bold flex items-center gap-2 transition-all shadow-neon-sm"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
