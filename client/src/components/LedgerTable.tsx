import React, { useState, useMemo } from 'react';
import { useKhata } from '../context/KhataContext';
import { Customer, Transaction } from '../types/khata';
import { formatINR, formatDate, formatPhone } from '../utils/formatters';
import {
  Search,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  AlertCircle,
  CheckCircle2,
  Calendar,
  ShoppingBag,
  User,
  Plus,
} from 'lucide-react';

interface LedgerTableProps {
  onSelectReminder: (customer: Customer) => void;
  onOpenManualEntryForCustomer: (customerName: string) => void;
}

export const LedgerTable: React.FC<LedgerTableProps> = ({
  onSelectReminder,
  onOpenManualEntryForCustomer,
}) => {
  const { customers, totalOutstanding, isLoading } = useKhata();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<'all' | 'unpaid' | 'overdue' | 'settled'>('all');
  const [expandedCustomerId, setExpandedCustomerId] = useState<string | null>(null);

  const toggleExpand = (customerId: string) => {
    setExpandedCustomerId((prev) => (prev === customerId ? null : customerId));
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        customer.name.toLowerCase().includes(q) ||
        customer.phone.includes(q) ||
        (customer.address && customer.address.toLowerCase().includes(q)) ||
        customer.transactions.some(
          (t) =>
            t.items?.some((i) => i.toLowerCase().includes(q)) ||
            (t.notes && t.notes.toLowerCase().includes(q))
        );

      if (!matchesSearch) return false;

      const hasOverdue = customer.transactions.some((t) => t.status === 'overdue');

      if (filterType === 'unpaid') {
        return customer.totalBalance > 0;
      }
      if (filterType === 'overdue') {
        return hasOverdue && customer.totalBalance > 0;
      }
      if (filterType === 'settled') {
        return customer.totalBalance <= 0;
      }

      return true;
    });
  }, [customers, searchQuery, filterType]);

  const unpaidCount = customers.filter((c) => c.totalBalance > 0).length;

  return (
    <div className="space-y-4">
      {/* Search and Filters Bar */}
      <div className="bg-obsidian-card border border-obsidian-border rounded-xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, phone, item, or notes..."
            className="w-full bg-obsidian-surface border border-obsidian-border focus:border-neon-cyan rounded-lg pl-10 pr-4 py-2 text-xs md:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-neon-cyan transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-slate-300"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              filterType === 'all'
                ? 'bg-neon-cyan/20 border border-neon-cyan text-neon-cyan'
                : 'bg-obsidian-surface text-slate-400 hover:text-slate-200 border border-obsidian-border'
            }`}
          >
            All ({customers.length})
          </button>

          <button
            onClick={() => setFilterType('unpaid')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              filterType === 'unpaid'
                ? 'bg-amber-500/20 border border-amber-500 text-amber-300'
                : 'bg-obsidian-surface text-slate-400 hover:text-slate-200 border border-obsidian-border'
            }`}
          >
            Pending Credit ({unpaidCount})
          </button>

          <button
            onClick={() => setFilterType('overdue')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              filterType === 'overdue'
                ? 'bg-rose-500/20 border border-rose-500 text-rose-300'
                : 'bg-obsidian-surface text-slate-400 hover:text-slate-200 border border-obsidian-border'
            }`}
          >
            Overdue
          </button>

          <button
            onClick={() => setFilterType('settled')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              filterType === 'settled'
                ? 'bg-emerald-500/20 border border-emerald-500 text-emerald-300'
                : 'bg-obsidian-surface text-slate-400 hover:text-slate-200 border border-obsidian-border'
            }`}
          >
            Settled
          </button>
        </div>
      </div>

      {/* Total Outstanding Metric Strip */}
      <div className="flex items-center justify-between px-2 text-xs text-slate-400">
        <span>
          Showing <strong className="text-white">{filteredCustomers.length}</strong> of{' '}
          {customers.length} ledger accounts
        </span>
        <span>
          Total Khata Outstanding:{' '}
          <strong className="text-neon-cyan font-mono text-sm">
            {formatINR(totalOutstanding)}
          </strong>
        </span>
      </div>

      {/* Customer List Cards */}
      {isLoading ? (
        <div className="bg-obsidian-card border border-obsidian-border rounded-xl p-8 text-center text-slate-400 animate-pulse">
          Loading digital ledger...
        </div>
      ) : filteredCustomers.length === 0 ? (
        <div className="bg-obsidian-card border border-obsidian-border rounded-xl p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-obsidian-surface border border-obsidian-border flex items-center justify-center mx-auto text-slate-500">
            <User className="w-6 h-6" />
          </div>
          <p className="text-slate-300 font-medium">No matching customers found</p>
          <p className="text-xs text-slate-500">
            Try adjusting your search query or speak a new transaction above.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredCustomers.map((customer) => {
            const isExpanded = expandedCustomerId === customer.id;
            const hasOverdue = customer.transactions.some((t) => t.status === 'overdue');
            const isOutstanding = customer.totalBalance > 0;

            return (
              <div
                key={customer.id}
                className={`bg-obsidian-card border transition-all rounded-xl overflow-hidden ${
                  isExpanded
                    ? 'border-neon-cyan/50 shadow-neon-sm'
                    : 'border-obsidian-border hover:border-obsidian-muted'
                }`}
              >
                {/* Main Customer Header Bar */}
                <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                        isOutstanding
                          ? hasOverdue
                            ? 'bg-rose-500/10 border border-rose-500/30 text-rose-400'
                            : 'bg-amber-500/10 border border-amber-500/30 text-amber-400'
                          : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                      }`}
                    >
                      {customer.name.slice(0, 2).toUpperCase()}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-white text-base">{customer.name}</h3>
                        {customer.preferredLanguage && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-obsidian-surface border border-obsidian-border text-slate-400 uppercase font-mono">
                            {customer.preferredLanguage}
                          </span>
                        )}
                        {hasOverdue && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> Overdue
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs text-slate-400 mt-1 flex-wrap">
                        <span>{formatPhone(customer.phone)}</span>
                        {customer.address && (
                          <span className="truncate max-w-xs text-slate-500">
                            • {customer.address}
                          </span>
                        )}
                        {customer.lastTransactionDate && (
                          <span className="text-slate-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Last:{' '}
                            {formatDate(customer.lastTransactionDate)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Balance & Actions */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-obsidian-border/50">
                    <div className="text-left sm:text-right">
                      <div className="text-xs text-slate-400">Total Udhaar / Balance</div>
                      <div
                        className={`text-lg font-bold font-mono ${
                          isOutstanding ? 'text-amber-400' : 'text-emerald-400'
                        }`}
                      >
                        {formatINR(customer.totalBalance)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Send Reminder button only for customers with balance > 0 */}
                      {isOutstanding && (
                        <button
                          onClick={() => onSelectReminder(customer)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                          title="Generate WhatsApp Debt Recovery Message"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Remind</span>
                        </button>
                      )}

                      {/* Quick manual entry button */}
                      <button
                        onClick={() => onOpenManualEntryForCustomer(customer.name)}
                        className="p-1.5 rounded-lg bg-obsidian-surface hover:bg-obsidian-hover border border-obsidian-border text-slate-300 hover:text-white"
                        title={`Add entry for ${customer.name}`}
                      >
                        <Plus className="w-4 h-4" />
                      </button>

                      {/* Expand / Collapse history */}
                      <button
                        onClick={() => toggleExpand(customer.id)}
                        className="p-1.5 rounded-lg bg-obsidian-surface hover:bg-obsidian-hover border border-obsidian-border text-slate-400 hover:text-white"
                        title={isExpanded ? 'Hide history' : 'Show history'}
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Transaction History Drawer */}
                {isExpanded && (
                  <div className="bg-obsidian-surface/60 border-t border-obsidian-border px-4 py-3">
                    <div className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-neon-cyan" />
                      Transaction Ledger History ({customer.transactions?.length || 0})
                    </div>

                    {customer.transactions && customer.transactions.length > 0 ? (
                      <div className="space-y-2">
                        {customer.transactions.map((tx: Transaction) => {
                          const isCredit = tx.type === 'credit';
                          return (
                            <div
                              key={tx.id}
                              className="bg-obsidian-card/80 border border-obsidian-border/80 rounded-lg p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                            >
                              <div className="flex items-start gap-2.5">
                                <div
                                  className={`p-1 rounded mt-0.5 ${
                                    isCredit
                                      ? 'bg-rose-500/10 text-rose-400'
                                      : 'bg-emerald-500/10 text-emerald-400'
                                  }`}
                                >
                                  {isCredit ? (
                                    <ShoppingBag className="w-3.5 h-3.5" />
                                  ) : (
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                  )}
                                </div>

                                <div>
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`font-semibold capitalize ${
                                        isCredit ? 'text-rose-400' : 'text-emerald-400'
                                      }`}
                                    >
                                      {tx.type}
                                    </span>
                                    {tx.status && (
                                      <span
                                        className={`text-[10px] px-1.5 py-0.2 rounded font-medium ${
                                          tx.status === 'overdue'
                                            ? 'bg-rose-500/20 text-rose-300'
                                            : tx.status === 'paid'
                                            ? 'bg-emerald-500/20 text-emerald-300'
                                            : 'bg-slate-700 text-slate-300'
                                        }`}
                                      >
                                        {tx.status}
                                      </span>
                                    )}
                                  </div>

                                  {tx.items && tx.items.length > 0 && (
                                    <div className="text-slate-300 mt-0.5">
                                      Items: {tx.items.join(', ')}
                                    </div>
                                  )}

                                  {tx.notes && (
                                    <div className="text-slate-500 italic mt-0.5">{tx.notes}</div>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center sm:flex-col sm:items-end justify-between text-right">
                                <span
                                  className={`font-mono font-bold text-sm ${
                                    isCredit ? 'text-rose-400' : 'text-emerald-400'
                                  }`}
                                >
                                  {isCredit ? '+' : '-'} {formatINR(tx.amount)}
                                </span>
                                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                                  <span>{formatDate(tx.date)}</span>
                                  {tx.dueDate && (
                                    <span className="text-amber-400/90 flex items-center gap-0.5">
                                      <Calendar className="w-3 h-3" /> Due: {formatDate(tx.dueDate)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 italic">No transactions recorded yet.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
