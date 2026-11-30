import React, { useState, useEffect } from 'react';
import { useKhata } from '../context/KhataContext';
import { SupportedLanguage, TransactionType } from '../types/khata';
import { X, Plus, AlertCircle, Loader2 } from 'lucide-react';

interface ManualEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCustomerName?: string;
}

export const ManualEntryModal: React.FC<ManualEntryModalProps> = ({
  isOpen,
  onClose,
  defaultCustomerName = '',
}) => {
  const { customers, preferredLanguage, createTransaction } = useKhata();

  const [customerName, setCustomerName] = useState<string>(defaultCustomerName);
  const [type, setType] = useState<TransactionType>('credit');
  const [amount, setAmount] = useState<string>('');
  const [items, setItems] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [lang, setLang] = useState<SupportedLanguage>(preferredLanguage);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (defaultCustomerName) {
      setCustomerName(defaultCustomerName);
    }
  }, [defaultCustomerName]);

  useEffect(() => {
    setLang(preferredLanguage);
  }, [preferredLanguage]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedAmount = parseFloat(amount);
    if (!customerName.trim()) {
      setError('Customer name is required.');
      return;
    }
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }

    setIsSubmitting(true);
    try {
      const itemsList = items
        .split(',')
        .map((i) => i.trim())
        .filter(Boolean);

      await createTransaction({
        customerName: customerName.trim(),
        type,
        amount: parsedAmount,
        items: itemsList.length > 0 ? itemsList : undefined,
        dueDate: dueDate || undefined,
        notes: notes.trim() || undefined,
        preferredLanguage: lang,
      });

      // Reset & close
      setCustomerName('');
      setAmount('');
      setItems('');
      setDueDate('');
      setNotes('');
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to record entry');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-obsidian-card border border-obsidian-border rounded-2xl max-w-md w-full overflow-hidden shadow-2xl relative">
        {/* Header */}
        <div className="p-4 border-b border-obsidian-border flex items-center justify-between bg-obsidian-surface">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan flex items-center justify-center">
              <Plus className="w-4 h-4 text-neon-cyan" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">New Khata Transaction</h2>
              <p className="text-[11px] text-slate-400">Manual Entry & Customer Ledger Update</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-obsidian-border transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Type Toggle: Credit vs Payment */}
          <div>
            <label className="text-xs text-slate-400 block mb-1.5 font-medium">
              Transaction Type
            </label>
            <div className="grid grid-cols-2 gap-2 bg-obsidian-surface p-1 rounded-xl border border-obsidian-border">
              <button
                type="button"
                onClick={() => setType('credit')}
                className={`py-2 text-xs font-bold rounded-lg transition-all ${
                  type === 'credit'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Udhaar / Credit Given
              </button>
              <button
                type="button"
                onClick={() => setType('payment')}
                className={`py-2 text-xs font-bold rounded-lg transition-all ${
                  type === 'payment'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Payment / Cash Received
              </button>
            </div>
          </div>

          {/* Customer Name */}
          <div>
            <label className="text-xs text-slate-400 block mb-1 font-medium">Customer Name *</label>
            <input
              type="text"
              list="customer-suggestions"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Ramesh Kumar"
              required
              className="w-full bg-obsidian-surface border border-obsidian-border focus:border-neon-cyan rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-neon-cyan"
            />
            <datalist id="customer-suggestions">
              {customers.map((c) => (
                <option key={c.id} value={c.name} />
              ))}
            </datalist>
          </div>

          {/* Amount */}
          <div>
            <label className="text-xs text-slate-400 block mb-1 font-medium">
              Amount (₹ INR) *
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-mono font-bold text-xs">
                ₹
              </span>
              <input
                type="number"
                step="any"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="430"
                required
                className="w-full bg-obsidian-surface border border-obsidian-border focus:border-neon-cyan rounded-xl pl-8 pr-3.5 py-2.5 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:ring-1 focus:ring-neon-cyan"
              />
            </div>
          </div>

          {/* Items (optional) */}
          {type === 'credit' && (
            <div>
              <label className="text-xs text-slate-400 block mb-1 font-medium">
                Items Taken (comma separated)
              </label>
              <input
                type="text"
                value={items}
                onChange={(e) => setItems(e.target.value)}
                placeholder="e.g. 2 kg sugar, 1 liter oil"
                className="w-full bg-obsidian-surface border border-obsidian-border focus:border-neon-cyan rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-neon-cyan"
              />
            </div>
          )}

          {/* Due Date & Language in a row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1 font-medium">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-obsidian-surface border border-obsidian-border focus:border-neon-cyan rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-neon-cyan"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1 font-medium">Language</label>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as SupportedLanguage)}
                className="w-full bg-obsidian-surface border border-obsidian-border focus:border-neon-cyan rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-neon-cyan"
              >
                <option value="en">English (EN)</option>
                <option value="hi">हिंदी (HI)</option>
                <option value="ta">தமிழ் (TA)</option>
                <option value="ml">മലയാളം (ML)</option>
              </select>
            </div>
          </div>

          {/* Notes (optional) */}
          <div>
            <label className="text-xs text-slate-400 block mb-1 font-medium">Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Weekly ration bill"
              className="w-full bg-obsidian-surface border border-obsidian-border focus:border-neon-cyan rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-neon-cyan"
            />
          </div>

          {/* Submit Action */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-obsidian-border text-slate-300 hover:text-white hover:bg-obsidian-surface text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-neon-cyan hover:bg-neon-cyanHover text-obsidian text-xs font-bold flex items-center gap-1.5 shadow-neon-sm transition-all disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Recording...</span>
                </>
              ) : (
                <span>Record Transaction</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
