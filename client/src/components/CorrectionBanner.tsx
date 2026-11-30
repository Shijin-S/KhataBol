import React from 'react';
import { useKhata } from '../context/KhataContext';
import { formatINR } from '../utils/formatters';
import { CheckCircle2, X, Sparkles } from 'lucide-react';

export const CorrectionBanner: React.FC = () => {
  const { appliedCorrection, activeEntry, clearCorrection } = useKhata();

  if (!appliedCorrection) return null;

  const { field, previousValue, newValue } = appliedCorrection;

  const renderValueDiff = () => {
    if (field === 'amount') {
      return (
        <span className="flex items-center gap-2">
          <span className="line-through text-rose-400 font-mono text-sm opacity-80">
            {formatINR(Number(previousValue))}
          </span>
          <span className="text-slate-400 font-bold">→</span>
          <span className="text-neon-cyan font-mono font-bold text-base bg-neon-cyan/10 px-2 py-0.5 rounded border border-neon-cyan/30 shadow-neon-sm">
            {formatINR(Number(newValue))}
          </span>
        </span>
      );
    }

    return (
      <span className="flex items-center gap-2">
        <span className="line-through text-rose-400 opacity-80">
          {String(previousValue)}
        </span>
        <span className="text-slate-400 font-bold">→</span>
        <span className="text-neon-cyan font-bold bg-neon-cyan/10 px-2 py-0.5 rounded border border-neon-cyan/30">
          {String(newValue)}
        </span>
      </span>
    );
  };

  return (
    <div className="bg-gradient-to-r from-obsidian-surface via-obsidian-card to-obsidian-surface border-y md:border border-neon-cyan/40 md:rounded-xl p-3.5 my-3 shadow-neon-sm animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-neon-cyan/20 border border-neon-cyan/40 flex items-center justify-center flex-shrink-0 text-neon-cyan">
            <Sparkles className="w-4 h-4 text-neon-cyan animate-pulse" />
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="font-semibold text-white flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Spoken Correction Applied:
            </span>
            {activeEntry?.customerName && (
              <span className="text-xs px-2 py-0.5 rounded bg-obsidian-border text-slate-300 font-medium">
                Customer: {activeEntry.customerName}
              </span>
            )}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 capitalize">{field}:</span>
              {renderValueDiff()}
            </div>
          </div>
        </div>

        <button
          onClick={clearCorrection}
          className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-obsidian-border transition-colors flex-shrink-0"
          title="Dismiss banner"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
