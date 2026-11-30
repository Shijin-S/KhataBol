import React, { useState } from 'react';
import { KhataProvider } from './context/KhataContext';
import { Header } from './components/Header';
import { VoiceConsole } from './components/VoiceConsole';
import { CorrectionBanner } from './components/CorrectionBanner';
import { LedgerTable } from './components/LedgerTable';
import { SummaryModal } from './components/SummaryModal';
import { ReminderModal } from './components/ReminderModal';
import { ManualEntryModal } from './components/ManualEntryModal';
import { Customer } from './types/khata';

const AppContent: React.FC = () => {
  const [isSummaryOpen, setIsSummaryOpen] = useState<boolean>(false);
  const [isManualEntryOpen, setIsManualEntryOpen] = useState<boolean>(false);
  const [selectedCustomerForManual, setSelectedCustomerForManual] = useState<string>('');
  const [selectedReminderCustomer, setSelectedReminderCustomer] = useState<Customer | null>(null);

  const handleOpenManualEntry = (customerName: string = '') => {
    setSelectedCustomerForManual(customerName);
    setIsManualEntryOpen(true);
  };

  return (
    <div className="min-h-screen bg-obsidian text-slate-100 flex flex-col font-sans selection:bg-neon-cyan/20 selection:text-neon-cyan">
      {/* Top Header */}
      <Header
        onOpenSummary={() => setIsSummaryOpen(true)}
        onOpenManualEntry={() => handleOpenManualEntry('')}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6 space-y-6">
        {/* Real-time Voice Correction Diff Banner */}
        <CorrectionBanner />

        {/* Voice-First Input Console */}
        <section aria-label="Voice Console">
          <VoiceConsole onOpenSummary={() => setIsSummaryOpen(true)} />
        </section>

        {/* Ledger and Customers Section */}
        <section aria-label="Khata Ledger Accounts">
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <span>Customer Accounts & Udhaar Ledger</span>
            </h2>
          </div>

          <LedgerTable
            onSelectReminder={(customer) => setSelectedReminderCustomer(customer)}
            onOpenManualEntryForCustomer={(name) => handleOpenManualEntry(name)}
          />
        </section>
      </main>

      {/* Modals */}
      <SummaryModal
        isOpen={isSummaryOpen}
        onClose={() => setIsSummaryOpen(false)}
      />

      <ReminderModal
        isOpen={Boolean(selectedReminderCustomer)}
        customer={selectedReminderCustomer}
        onClose={() => setSelectedReminderCustomer(null)}
      />

      <ManualEntryModal
        isOpen={isManualEntryOpen}
        defaultCustomerName={selectedCustomerForManual}
        onClose={() => {
          setIsManualEntryOpen(false);
          setSelectedCustomerForManual('');
        }}
      />

      {/* Footer */}
      <footer className="border-t border-obsidian-border bg-obsidian-dark/80 py-4 px-4 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <strong className="text-slate-300">KhataBol (खाताबोल)</strong> — Voice-First Digital Khata & Unpaid Credit Recovery
          </div>
          <div className="text-[11px] text-slate-400">
            Scaler × Wispr Flow Hackathon ("India Runs on Voice" - Round 2)
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <KhataProvider>
      <AppContent />
    </KhataProvider>
  );
}
