import React from 'react';
import { Search, Sun, Moon, Bell, Menu } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';

export default function Navbar({ onMenuToggle }) {
  const { darkMode, setDarkMode, searchQuery, setSearchQuery } = useDashboard();

  return (
    <header className="sticky top-0 z-20 h-auto py-3 md:py-0 md:h-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-emerald-100 dark:border-purple-900/40 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-3 sm:px-6 lg:px-8 transition-all duration-500">

      <div className="flex items-center gap-3 w-full sm:w-auto sm:flex-1 min-w-0">
        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={onMenuToggle}
          className="md:hidden p-2.5 rounded-xl bg-emerald-50 dark:bg-purple-900/30 hover:bg-emerald-100 dark:hover:bg-purple-900/50 text-emerald-700 dark:text-purple-300 transition-all duration-300 flex-shrink-0 border border-emerald-200/60 dark:border-purple-700/40"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search bar */}
        <div className="relative flex-1 max-w-xs sm:max-w-md min-w-0 flex items-center
          bg-emerald-50/80 dark:bg-purple-950/30
          rounded-xl px-3 sm:px-4 py-2
          border border-emerald-200/60 dark:border-purple-800/40
          focus-within:bg-white dark:focus-within:bg-slate-900
          focus-within:border-emerald-400 dark:focus-within:border-purple-500
          focus-within:ring-4 focus-within:ring-emerald-400/15 dark:focus-within:ring-purple-500/20
          transition-all duration-300 group overflow-hidden"
        >
          <div className="shrink-0 mr-2 sm:mr-3 flex items-center justify-center pointer-events-none">
            <Search className="w-4 h-4 text-emerald-400 dark:text-purple-400 group-focus-within:text-emerald-600 dark:group-focus-within:text-purple-300 transition-colors duration-300" />
          </div>
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ background: 'transparent', border: 'none', outline: 'none', padding: 0, width: '100%' }}
            className="text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-0 focus:outline-none min-w-0"
          />
        </div>
      </div>

      {/* Right side controls */}
      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0 justify-end w-full sm:w-auto">

        {/* Theme Toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`p-2 sm:p-2.5 rounded-xl border transition-all duration-300 active:scale-95
            ${darkMode
              ? 'bg-purple-900/30 hover:bg-purple-900/50 border-purple-700/40 text-purple-300 hover:text-purple-100'
              : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200/60 text-emerald-600 hover:text-emerald-800'
            }`}
          aria-label="Toggle dark mode"
        >
          {darkMode ? (
            <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 animate-[spin_4s_linear_infinite]" />
          ) : (
            <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
          )}
        </button>

        {/* Notifications */}
        <button
          className={`hidden sm:flex p-2.5 rounded-xl border relative transition-all duration-300 active:scale-95
            ${darkMode
              ? 'bg-purple-900/30 hover:bg-purple-900/50 border-purple-700/40 text-purple-300'
              : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200/60 text-emerald-600'
            }`}
        >
          <Bell className="w-5 h-5" />
          <span className={`absolute top-2.5 right-2.5 w-2 h-2 rounded-full animate-pulse ${darkMode ? 'bg-purple-400' : 'bg-emerald-500'}`} />
        </button>

      </div>
    </header>
  );
}