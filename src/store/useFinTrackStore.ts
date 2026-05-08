import { useState, useEffect } from 'react';

export type AllocationRule = {
  id: string;
  name: string;
  amount: number;
  isCompleted?: boolean;
};

export type ExpenseTransaction = {
  id: string;
  type: 'expense';
  amount: number;
  category: string;
  date: string;
  title: string;
};

export type BudgetSplit = {
  category: string;
  amount: number;
};

export type BudgetTransaction = {
  id: string;
  type: 'budget';
  amount: number;
  date: string;
  title: string;
  splits: BudgetSplit[];
};

export type TransferTransaction = {
  id: string;
  type: 'transfer';
  fromCategory: string;
  toCategory: string;
  amount: number;
  date: string;
  title: string;
};

export type Transaction = ExpenseTransaction | BudgetTransaction | TransferTransaction;

export type PastCycle = {
  id: string;
  endDate: string;
  transactions: Transaction[];
};

type State = {
  rules: AllocationRule[];
  transactions: Transaction[];
  pastCycles: PastCycle[];
};

const getInitialState = (): State => {
  const saved = localStorage.getItem('fintrack_state_v7');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed.rules) {
        parsed.rules = parsed.rules.map((r: any) => {
          if (r.amount === undefined && r.percentage !== undefined) {
            return { ...r, amount: r.percentage };
          }
          return r;
        });
      }
      if (!parsed.pastCycles) parsed.pastCycles = [];
      return parsed;
    } catch (e) {}
  }
  return { rules: [], transactions: [], pastCycles: [] };
};

let state: State = getInitialState();
type Listener = () => void;
const listeners = new Set<Listener>();

const notify = () => {
  localStorage.setItem('fintrack_state_v7', JSON.stringify(state));
  listeners.forEach((l) => l());
};

export const getBalances = (transactions: Transaction[], rules: AllocationRule[]) => {
  const balances: Record<string, number> = { Saved: 0 };
  rules.forEach(r => balances[r.name] = 0);
  
  transactions.forEach(t => {
    if (t.type === 'budget') {
      t.splits.forEach(s => {
        if (balances[s.category] === undefined) balances[s.category] = 0;
        balances[s.category] += s.amount;
      });
    } else if (t.type === 'expense') {
      if (balances[t.category] === undefined) balances[t.category] = 0;
      balances[t.category] -= t.amount;
    } else if (t.type === 'transfer') {
      if (balances[t.fromCategory] === undefined) balances[t.fromCategory] = 0;
      if (balances[t.toCategory] === undefined) balances[t.toCategory] = 0;
      balances[t.fromCategory] -= t.amount;
      balances[t.toCategory] += t.amount;
    }
  });
  return balances;
};

export const actions = {
  addRule: (rule: Omit<AllocationRule, 'id'>) => {
    state = { ...state, rules: [...state.rules, { ...rule, id: Math.random().toString(36).substring(7) }] };
    notify();
  },
  updateRule: (id: string, updates: Partial<AllocationRule>) => {
    state = { ...state, rules: state.rules.map(r => r.id === id ? { ...r, ...updates } : r) };
    notify();
  },
  toggleRuleComplete: (id: string) => {
    state = { ...state, rules: state.rules.map(r => r.id === id ? { ...r, isCompleted: !r.isCompleted } : r) };
    notify();
  },
  completeCycle: () => {
    const cycleId = Math.random().toString(36).substring(7);
    const cycle: PastCycle = {
      id: cycleId,
      endDate: new Date().toISOString(),
      transactions: state.transactions
    };
    
    // reset rule completions
    const currentRules = state.rules.map(r => ({ ...r, isCompleted: false }));

    state = { 
      ...state, 
      pastCycles: [cycle, ...state.pastCycles],
      transactions: [],
      rules: currentRules
    };
    notify();
  },
  deleteRule: (id: string) => {
    state = { ...state, rules: state.rules.filter(r => r.id !== id) };
    notify();
  },
  addDeposit: (depositAmount: number, title: string) => {
    const splits: BudgetSplit[] = [];
    let remainderForSaved = depositAmount;
    
    state.rules.forEach(r => {
      splits.push({ category: r.name, amount: r.amount });
      remainderForSaved -= r.amount;
    });

    splits.push({ category: 'Saved', amount: remainderForSaved });

    const t: BudgetTransaction = {
      id: Math.random().toString(36).substring(7),
      type: 'budget',
      amount: depositAmount,
      date: new Date().toISOString(),
      title,
      splits
    };
    state = { ...state, transactions: [t, ...state.transactions] };
    notify();
  },
  addTransfer: (fromCategory: string, toCategory: string, amount: number, title: string) => {
    const t: TransferTransaction = {
      id: Math.random().toString(36).substring(7),
      type: 'transfer',
      fromCategory,
      toCategory,
      amount,
      date: new Date().toISOString(),
      title
    };
    state = { ...state, transactions: [t, ...state.transactions] };
    notify();
  },
  addExpense: (amount: number, category: string, title: string) => {
    const t: ExpenseTransaction = {
      id: Math.random().toString(36).substring(7),
      type: 'expense',
      amount,
      category,
      date: new Date().toISOString(),
      title
    };
    state = { ...state, transactions: [t, ...state.transactions] };
    notify();
  },
  deleteTransaction: (id: string) => {
    state = { ...state, transactions: state.transactions.filter(t => t.id !== id) };
    notify();
  },
  resetData: () => {
    state = { rules: [], transactions: [], pastCycles: [] };
    notify();
  }
};

export function useFinTrackStore() {
  const [snapshot, setSnapshot] = useState(state);
  
  useEffect(() => {
    const listener = () => setSnapshot(state);
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  }, []);

  const balances = getBalances(snapshot.transactions, snapshot.rules);
  const totalBalance = Object.values(balances).reduce((sum, val) => sum + val, 0);

  return {
    ...snapshot,
    ...actions,
    balances,
    totalBalance
  };
}
