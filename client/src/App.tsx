import React, { useState, useEffect } from 'react';
import { KhataProvider } from './context/KhataContext';
import { Header } from './components/Header';
import { VoiceConsole } from './components/VoiceConsole';
import { CorrectionBanner } from './components/CorrectionBanner';
import { LedgerTable } from './components/LedgerTable';
import { SummaryModal } from './components/SummaryModal';
import { ReminderModal } from './components/ReminderModal';
import { ManualEntryModal } from './components/ManualEntryModal';
import { TutorialModal } from './components/TutorialModal';
import { HelpSidebar } from './components/HelpSidebar';
import { Customer } from './types/khata';

const AppContent: React.FC = () => {
  const [isSummaryOpen, setIsSummaryOpen] = useState<boolean>(false);
  const [isManualEntryOpen, setIsManualEntryOpen] = useState<boolean>(false);
  const [selectedCustomerForManual, setSelectedCustomerForManual] = useState<string>('');
  const [selectedReminderCustomer, setSelectedReminderCustomer] = useState<Customer | null>(null);
  const [isTutorialOpen, setIsTutorialOpen] = useState<boolean>(false);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);

  // Show tutorial on first visit
  useEffect(() => {
    const seen = localStorage.getItem('khatabol_tutorial_seen');
    if (!seen) {
      setIsTutorialOpen(true);
      localStorage.setItem('khatabol_tutorial_seen', '1');
    }
  }, []);

  // Press '?' anywhere to open tutorial
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        const tag = (e.target as HTMLElement).tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          setIsTutorialOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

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
        onOpenTutorial={() => setIsTutorialOpen(true)}
        onToggleHelp={() => setIsHelpOpen((o) => !o)}
        isHelpOpen={isHelpOpen}
      />

      {/* Main layout: shifts left when sidebar is open on wide screens */}
      <div className={`flex flex-1 transition-all duration-300 ${isHelpOpen ? 'lg:mr-80' : ''}`}>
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
              <h2 className="text-base font-bold text-white tracking-tight">
                Customer Accounts &amp; Udhaar Ledger
              </h2>
            </div>

            <LedgerTable
              onSelectReminder={(customer) => setSelectedReminderCustomer(customer)}
              onOpenManualEntryForCustomer={(name) => handleOpenManualEntry(name)}
            />
          </section>
        </main>
      </div>

      {/* Modals */}
      <TutorialModal
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />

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

      {/* Help Sidebar */}
      <HelpSidebar
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        onOpenTutorial={() => { setIsHelpOpen(false); setIsTutorialOpen(true); }}
      />

      {/* Footer */}
      <footer className={`border-t border-obsidian-border bg-obsidian-dark/80 py-4 px-4 text-center text-xs text-slate-400 transition-all duration-300 ${isHelpOpen ? 'lg:mr-80' : ''}`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <strong className="text-slate-300">KhataBol (खाताबोल)</strong> — Voice-First Digital Khata &amp; Unpaid Credit Recovery
          </div>
          <div className="text-[11px] text-slate-500">
            Press <kbd className="bg-obsidian-surface border border-obsidian-border rounded px-1.5 py-0.5 font-mono text-slate-300">?</kbd> to open tutorial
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
