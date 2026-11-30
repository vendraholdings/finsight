import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const LedgerContext = createContext(null);

const STORAGE_KEY = '@finsight/ledger/v1';
const DAY = 864e5;
const HOUR = 36e5;
const now = Date.now();

// Seeded ledger for first launch, so the demo has history for the
// regression and the 7-day chart.
const SEED = [
  { id: 1, type: 'expense', name: 'Chicken rice', category: 'Food', amount: 5.5, timestamp: now - 4 * HOUR },
  { id: 2, type: 'expense', name: 'Grab to school', category: 'Transport', amount: 12.4, timestamp: now - 1 * DAY },
  { id: 3, type: 'expense', name: 'Bubble tea', category: 'Food', amount: 6.8, timestamp: now - 1 * DAY - 2 * HOUR },
  { id: 4, type: 'expense', name: 'Mala dinner', category: 'Food', amount: 18.6, timestamp: now - 2 * DAY },
  { id: 5, type: 'expense', name: 'Movie night', category: 'Fun', amount: 15, timestamp: now - 3 * DAY },
  { id: 6, type: 'expense', name: 'Spotify', category: 'Bills', amount: 11.98, timestamp: now - 5 * DAY },
  { id: 7, type: 'expense', name: 'Sneakers', category: 'Shopping', amount: 89, timestamp: now - 6 * DAY },
  { id: 8, type: 'income', name: 'Ang bao from grandma', category: 'Allowance', amount: 50, timestamp: now - 8 * DAY },
  { id: 9, type: 'expense', name: 'MRT top-up', category: 'Transport', amount: 20, timestamp: now - 9 * DAY },
  { id: 10, type: 'income', name: 'Part-time pay', category: 'Salary', amount: 300, timestamp: now - 12 * DAY },
];

let nextId = 11;

export function LedgerProvider({ children }) {
  // null = still hydrating from storage
  const [transactions, setTransactions] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            nextId = Math.max(nextId, parsed.reduce((max, t) => Math.max(max, t.id), 0) + 1);
            setTransactions((prev) => prev ?? parsed);
            return;
          }
        }
        setTransactions((prev) => prev ?? SEED);
      })
      .catch(() => setTransactions((prev) => prev ?? SEED));
  }, []);

  useEffect(() => {
    if (transactions) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(transactions)).catch(() => {});
    }
  }, [transactions]);

  const addTransaction = useCallback((txn) => {
    const id = nextId++;
    setTransactions((prev) => [{ ...txn, id }, ...(prev || [])]);
  }, []);

  const updateTransaction = useCallback((id, patch) => {
    setTransactions((prev) => (prev || []).map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }, []);

  const removeTransaction = useCallback((id) => {
    setTransactions((prev) => (prev || []).filter((t) => t.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      transactions: transactions || [],
      hydrated: transactions !== null,
      addTransaction,
      updateTransaction,
      removeTransaction,
    }),
    [transactions, addTransaction, updateTransaction, removeTransaction]
  );

  return <LedgerContext.Provider value={value}>{children}</LedgerContext.Provider>;
}

export function useLedger() {
  const ctx = useContext(LedgerContext);
  if (!ctx) throw new Error('useLedger must be used inside LedgerProvider');
  return ctx;
}
