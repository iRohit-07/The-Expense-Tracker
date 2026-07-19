import React, { createContext, useContext, useState, useEffect } from 'react';

const DashboardContext = createContext();

const initialTransactions = [
  { id: '1', type: 'income', category: 'Salary', description: 'Monthly Tech Salary', amount: 5000, date: '2026-06-01', status: 'Completed' },
  { id: '2', type: 'expense', category: 'Food', description: 'Groceries Swiggy', amount: 150, date: '2026-06-03', status: 'Completed' },
  { id: '3', type: 'expense', category: 'Bills', description: 'Electricity Bill', amount: 200, date: '2026-06-04', status: 'Completed' },
  { id: '4', type: 'expense', category: 'Entertainment', description: 'Netflix Subscription', amount: 15, date: '2026-06-05', status: 'Completed' },
  { id: '5', type: 'income', category: 'Freelance', description: 'Frontend Consulting', amount: 1200, date: '2026-06-08', status: 'Completed' },
];

export function DashboardProvider({ children }) {
  const [transactions, setTransactions] = useState([]);
  const [darkMode, setDarkModeState] = useState(false);
  const [budgetGoal, setBudgetGoalState] = useState(2000);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [isLoading, setIsLoading] = useState(true);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const localTxs = localStorage.getItem('fintech_txs');
      setTransactions(localTxs ? JSON.parse(localTxs) : initialTransactions);
      if (!localTxs) localStorage.setItem('fintech_txs', JSON.stringify(initialTransactions));

      const localDark = localStorage.getItem('fintech_dark');
      if (localDark) setDarkModeState(JSON.parse(localDark));

      const localBudget = localStorage.getItem('fintech_budget');
      if (localBudget) setBudgetGoalState(JSON.parse(localBudget));
    } catch (err) {
      console.error('LocalStorage read error:', err);
      setTransactions(initialTransactions);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // CRUD Methods
  const addTransaction = (tx) => {
    const newTx = { ...tx, id: Date.now().toString() };
    const updated = [newTx, ...transactions];
    setTransactions(updated);
    localStorage.setItem('fintech_txs', JSON.stringify(updated));
  };

  const editTransaction = (updatedTx) => {
    const updated = transactions.map(tx => tx.id === updatedTx.id ? updatedTx : tx);
    setTransactions(updated);
    localStorage.setItem('fintech_txs', JSON.stringify(updated));
  };

  const deleteTransaction = (id) => {
    const updated = transactions.filter(tx => tx.id !== id);
    setTransactions(updated);
    localStorage.setItem('fintech_txs', JSON.stringify(updated));
  };

  const setBudgetGoal = (val) => {
    setBudgetGoalState(val);
    localStorage.setItem('fintech_budget', JSON.stringify(val));
  };

  const setDarkMode = (val) => {
    setDarkModeState(val);
    localStorage.setItem('fintech_dark', JSON.stringify(val));
  };

  // Financial calculations
  const totalIncome = transactions
    .filter(tx => tx.type === 'income')
    .reduce((sum, tx) => sum + parseFloat(tx.amount || 0), 0);

  const totalExpenses = transactions
    .filter(tx => tx.type === 'expense')
    .reduce((sum, tx) => sum + parseFloat(tx.amount || 0), 0);

  const totalBalance = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-900 text-white gap-4 font-sans">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20 animate-pulse"></div>
          <div className="absolute inset-0 rounded-full border-4 border-t-indigo-500 animate-spin"></div>
        </div>
        <div className="flex flex-col items-center gap-1">
          <h2 className="text-lg font-bold text-slate-100 tracking-wider">Loading Dashboard</h2>
          <p className="text-xs text-slate-400">Fetching your financial data...</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardContext.Provider value={{
      transactions, addTransaction, editTransaction, deleteTransaction,
      darkMode, setDarkMode,
      budgetGoal, setBudgetGoal,
      searchQuery, setSearchQuery,
      categoryFilter, setCategoryFilter,
      typeFilter, setTypeFilter,
      financials: { totalBalance, totalIncome, totalExpenses, savingsRate }
    }}>
      <div className={darkMode ? 'dark text-slate-100' : 'text-slate-800'}>
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
          {children}
        </div>
      </div>
    </DashboardContext.Provider>
  );
}

export const useDashboard = () => useContext(DashboardContext);