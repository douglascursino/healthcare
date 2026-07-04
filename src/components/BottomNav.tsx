import React from 'react';
import { useHealth } from '../context/HealthContext';
import { LayoutDashboard, Calculator, Settings } from 'lucide-react';

export const BottomNav: React.FC = () => {
  const { activeView, navTo } = useHealth();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 w-full z-40 flex justify-around items-center px-4 py-3 pb-safe bg-white dark:bg-[#1a2333] shadow-[0_-4px_12px_rgba(0,0,0,0.06)] border-t border-[#c3c6d6]/20">
      <button
        onClick={() => navTo('dashboard')}
        className={`flex flex-col items-center justify-center transition-all duration-200 py-1 px-3 rounded-xl cursor-pointer ${
          activeView === 'dashboard'
            ? 'text-[#0052cc] dark:text-[#a0c0ff] scale-105'
            : 'text-[#737685] hover:text-[#434654]'
        }`}
      >
        <LayoutDashboard className="w-5 h-5 mb-1" />
        <span className="text-[10px] font-bold tracking-wider uppercase">Dashboard</span>
      </button>

      <button
        onClick={() => navTo('bmi-calculator')}
        className={`flex flex-col items-center justify-center transition-all duration-200 py-1 px-4 rounded-xl cursor-pointer ${
          activeView === 'bmi-calculator'
            ? 'text-[#0052cc] dark:text-[#a0c0ff] scale-105'
            : 'text-[#737685] hover:text-[#434654]'
        }`}
      >
        <Calculator className="w-5 h-5 mb-1" />
        <span className="text-[10px] font-bold tracking-wider uppercase">BMI Calc</span>
      </button>

      <button
        onClick={() => navTo('settings')}
        className={`flex flex-col items-center justify-center transition-all duration-200 py-1 px-3 rounded-xl cursor-pointer ${
          activeView === 'settings'
            ? 'text-[#0052cc] dark:text-[#a0c0ff] scale-105'
            : 'text-[#737685] hover:text-[#434654]'
        }`}
      >
        <Settings className="w-5 h-5 mb-1" />
        <span className="text-[10px] font-bold tracking-wider uppercase">Ajustes</span>
      </button>
    </nav>
  );
};
