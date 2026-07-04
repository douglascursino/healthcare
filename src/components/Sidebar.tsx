import React from 'react';
import { useHealth } from '../context/HealthContext';
import { LayoutDashboard, Calculator, Settings, LogOut, HeartPulse } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { activeView, navTo, logoutUser } = useHealth();

  return (
    <aside className="hidden md:flex flex-col h-screen sticky top-0 bg-[#f1f3ff] dark:bg-[#1f293d] text-[#434654] dark:text-[#c3c6d6] w-64 p-6 border-r border-[#c3c6d6]/30 justify-between shrink-0 select-none">
      <div>
        {/* Brand Header */}
        <div className="mb-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-[#0052cc] rounded-lg flex items-center justify-center text-white shadow-sm shrink-0">
            <HeartPulse className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-sans text-lg font-black text-[#003d9b] dark:text-[#a0c0ff] leading-none mb-1">Health Care</h1>
            <p className="text-xs font-semibold uppercase tracking-wider opacity-70">Medical Portal</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="space-y-2">
          <button
            onClick={() => navTo('dashboard')}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer ${
              activeView === 'dashboard'
                ? 'bg-[#0052cc] text-white shadow-md'
                : 'text-[#434654] dark:text-[#c3c6d6] hover:bg-[#e1e8ff] dark:hover:bg-[#2d3a4f]'
            }`}
          >
            <LayoutDashboard className="w-5 h-5 shrink-0" />
            Dashboard
          </button>

          <button
            onClick={() => navTo('bmi-calculator')}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer ${
              activeView === 'bmi-calculator'
                ? 'bg-[#0052cc] text-white shadow-md'
                : 'text-[#434654] dark:text-[#c3c6d6] hover:bg-[#e1e8ff] dark:hover:bg-[#2d3a4f]'
            }`}
          >
            <Calculator className="w-5 h-5 shrink-0" />
            BMI Calculator
          </button>
        </nav>
      </div>

      {/* Footer Navigation */}
      <div className="pt-6 border-t border-[#c3c6d6]/30 space-y-2">
        <button
          onClick={() => navTo('settings')}
          className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
            activeView === 'settings'
              ? 'bg-[#0052cc] text-white shadow-sm'
              : 'text-[#434654] dark:text-[#c3c6d6] hover:bg-[#e1e8ff] dark:hover:bg-[#2d3a4f]'
          }`}
        >
          <Settings className="w-5 h-5 shrink-0" />
          Settings
        </button>

        <button
          onClick={logoutUser}
          className="w-full flex items-center gap-4 px-4 py-3 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          Logout
        </button>
      </div>
    </aside>
  );
};
