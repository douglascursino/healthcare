import React from 'react';
import { useHealth } from '../context/HealthContext';
import { Sun, Moon, LogIn, HeartPulse } from 'lucide-react';

export const Header: React.FC = () => {
  const { currentUser, activeView, darkMode, toggleDarkMode, navTo, logoutUser } = useHealth();

  const getPageTitle = () => {
    switch (activeView) {
      case 'dashboard':
        return 'Health Overview';
      case 'bmi-calculator':
        return 'BMI Calculator';
      case 'settings':
        return 'Settings & Profile';
      default:
        return 'Medical Portal';
    }
  };

  return (
    <header className="flex justify-between items-center px-4 md:px-12 w-full h-16 bg-white dark:bg-[#1a2333] shadow-sm z-35 sticky top-0 select-none">
      {/* Title & Mobile Menu Trigger */}
      <div className="flex items-center gap-3">
        {/* Mobile HeartPulse icon badge */}
        <div className="md:hidden w-8 h-8 bg-[#0052cc] rounded-lg flex items-center justify-center text-white shrink-0">
          <HeartPulse className="w-4 h-4" />
        </div>
        <h2 className="font-sans text-base md:text-xl font-bold text-[#003d9b] dark:text-[#a0c0ff]">
          {getPageTitle()}
        </h2>
      </div>

      {/* Action items */}
      <div className="flex items-center gap-6">
        {/* Insights / Reports Tabs (Visible only on Dashboard and Desktop) */}
        {activeView === 'dashboard' && (
          <div className="hidden md:flex items-center gap-6 h-16 text-sm">
            <span className="text-[#0052cc] dark:text-[#a0c0ff] font-bold border-b-2 border-[#0052cc] dark:border-[#a0c0ff] h-full flex items-center px-1 cursor-pointer">
              Insights
            </span>
            <span className="text-[#737685] dark:text-[#c3c6d6] hover:bg-[#f1f3ff] dark:hover:bg-[#20293a] transition-colors py-1 px-3 rounded cursor-pointer font-semibold">
              Reports
            </span>
          </div>
        )}

        {/* Icons & Avatar Group */}
        <div className="flex items-center gap-3">
          {/* Light/Dark Mode Switcher */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-full hover:bg-[#f1f3ff] dark:hover:bg-[#20293a] text-[#0052cc] dark:text-[#a0c0ff] transition-all duration-200 cursor-pointer active:scale-95"
            title="Toggle theme"
          >
            {darkMode ? <Sun className="w-5 h-5 animate-pulse" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* User Profile Avatar */}
          {currentUser ? (
            <div 
              onClick={() => navTo('settings')}
              className="w-9 h-9 rounded-full overflow-hidden border-2 border-[#0052cc]/30 hover:border-[#0052cc] cursor-pointer transition-all active:scale-95 shrink-0"
              title="View profile settings"
            >
              <img
                className="w-full h-full object-cover"
                src={currentUser.avatarUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuClfWM7epzgjm72Oc8uETc986VNR7tv5N7AMW6SL5yd1WV5gdfBaGB7AUWwAilhl52MNkOaCrqz0iQB4lWwmAcpj3aKOydI4uBZbgOPd5tc_OJ8PiekKmu91O21s6JnJhP-zJcWfIZhJ4XOlChvrYmNNVmZMd08e4YkpRj4kzh6_e_n4uma6XoH8sex-WvHbnyhs0pHCgwXTPACDA3Em7CMFOyz59ucRL9Km1LOoefOFdart57c6Xg127nDRyrokHZS8PP_0uAEXpU'}
                alt={currentUser.name}
                referrerPolicy="no-referrer"
              />
            </div>
          ) : (
            <button
              onClick={() => navTo('settings')}
              className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg bg-[#0052cc] text-white hover:bg-[#003d9b] transition-all"
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
