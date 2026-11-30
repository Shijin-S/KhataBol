import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Customer,
  HealthResponse,
  SupportedLanguage,
  ActiveEntry,
  AppliedCorrection,
  CreateTransactionRequest,
  CreateTransactionResponse,
  LedgerResponse,
} from '../types/khata';

interface KhataContextType {
  customers: Customer[];
  totalOutstanding: number;
  health: HealthResponse | null;
  preferredLanguage: SupportedLanguage;
  setPreferredLanguage: (lang: SupportedLanguage) => void;
  activeEntry: ActiveEntry | null;
  setActiveEntry: (entry: ActiveEntry | null) => void;
  appliedCorrection: AppliedCorrection | null;
  setAppliedCorrection: (correction: AppliedCorrection | null) => void;
  isLoading: boolean;
  error: string | null;
  refreshLedger: () => Promise<void>;
  checkHealth: () => Promise<void>;
  createTransaction: (data: CreateTransactionRequest) => Promise<CreateTransactionResponse>;
  clearCorrection: () => void;
}

const KhataContext = createContext<KhataContextType | undefined>(undefined);

export const KhataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [totalOutstanding, setTotalOutstanding] = useState<number>(0);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>('en');
  const [activeEntry, setActiveEntry] = useState<ActiveEntry | null>(null);
  const [appliedCorrection, setAppliedCorrection] = useState<AppliedCorrection | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const checkHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data: HealthResponse = await res.json();
        setHealth(data);
      }
    } catch (err) {
      console.error('Failed to fetch backend health:', err);
    }
  }, []);

  const refreshLedger = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ledger');
      if (!res.ok) {
        throw new Error(`Failed to fetch ledger: ${res.statusText}`);
      }
      const data: LedgerResponse = await res.json();
      if (data.success) {
        setCustomers(data.customers || []);
        setTotalOutstanding(data.totalOutstanding || 0);
      }
    } catch (err: any) {
      setError(err.message || 'Error loading ledger');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createTransaction = useCallback(
    async (txData: CreateTransactionRequest): Promise<CreateTransactionResponse> => {
      const res = await fetch('/api/ledger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(txData),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || errJson.message || 'Failed to record transaction');
      }

      const result: CreateTransactionResponse = await res.json();
      await refreshLedger();

      if (result.data?.transaction) {
        setActiveEntry({
          id: result.data.transaction.id,
          customerName: result.data.customer.name,
          amount: result.data.transaction.amount,
          type: result.data.transaction.type,
          items: result.data.transaction.items,
          dueDate: result.data.transaction.dueDate,
          customerId: result.data.customer.id,
        });
      }

      return result;
    },
    [refreshLedger]
  );

  const clearCorrection = useCallback(() => {
    setAppliedCorrection(null);
  }, []);

  useEffect(() => {
    checkHealth();
    refreshLedger();
  }, [checkHealth, refreshLedger]);

  return (
    <KhataContext.Provider
      value={{
        customers,
        totalOutstanding,
        health,
        preferredLanguage,
        setPreferredLanguage,
        activeEntry,
        setActiveEntry,
        appliedCorrection,
        setAppliedCorrection,
        isLoading,
        error,
        refreshLedger,
        checkHealth,
        createTransaction,
        clearCorrection,
      }}
    >
      {children}
    </KhataContext.Provider>
  );
};

export const useKhata = (): KhataContextType => {
  const context = useContext(KhataContext);
  if (!context) {
    throw new Error('useKhata must be used within a KhataProvider');
  }
  return context;
};
