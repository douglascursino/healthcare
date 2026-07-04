import React from 'react';
import { HealthProvider, useHealth } from './context/HealthContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { Dashboard } from './pages/Dashboard';
import { BmiCalculator } from './pages/BmiCalculator';
import { Settings } from './pages/Settings';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { VerifyEmail } from './pages/VerifyEmail';
import { HeartPulse } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const AppContent: React.FC = () => {
  const { currentUser, activeView, registerScreenActive, toggleDarkMode, darkMode, authLoading, emailVerified } = useHealth();

  // Render correct main view
  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      case 'bmi-calculator':
        return <BmiCalculator />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  // 0. Loading State during Authentication Check
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#faf9ff] dark:bg-[#0b111b] flex items-center justify-center transition-colors duration-300">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 bg-[#0052cc] rounded-2xl flex items-center justify-center text-white shadow-md">
            <HeartPulse className="w-8 h-8 animate-pulse" />
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0052cc] dark:text-[#a0c0ff]">
            <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
            Verificando autenticação...
          </div>
        </div>
      </div>
    );
  }

  // 1. Unauthenticated State (Login / Register)
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#faf9ff] dark:bg-[#0b111b] flex flex-col justify-between transition-colors duration-300">
        
        {/* Simple top navbar for Auth pages */}
        <header className="bg-white dark:bg-[#1a2333] shadow-sm flex justify-between items-center px-6 md:px-12 w-full h-16 shrink-0 select-none border-b border-[#c3c6d6]/10">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.reload()}>
            <div className="w-8 h-8 bg-[#0052cc] rounded-lg flex items-center justify-center text-white shrink-0">
              <HeartPulse className="w-4 h-4" />
            </div>
            <span className="font-sans text-base md:text-lg font-black text-[#003d9b] dark:text-[#a0c0ff]">
              Health Care
            </span>
          </div>
          
          {/* Subtle upper right theme switcher */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-full hover:bg-[#f1f3ff] dark:hover:bg-[#20293a] text-[#0052cc] dark:text-[#a0c0ff] cursor-pointer transition-all active:scale-95"
            title="Mudar tema"
          >
            {darkMode ? (
              <span className="text-xs font-bold uppercase tracking-wider">Modo Claro</span>
            ) : (
              <span className="text-xs font-bold uppercase tracking-wider">Modo Escuro</span>
            )}
          </button>
        </header>

        {/* Auth Forms section center wrapper */}
        <main className="flex-grow flex items-center justify-center py-10 relative overflow-hidden">
          {/* Background visuals */}
          <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-[#dae2ff]/30 dark:bg-[#003d9b]/10 rounded-full blur-3xl opacity-50"></div>
          <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-[#6dfad2]/20 dark:bg-[#006b55]/10 rounded-full blur-3xl opacity-50"></div>

          <AnimatePresence mode="wait">
            <motion.div
              key={registerScreenActive ? 'register' : 'login'}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="w-full flex justify-center"
            >
              {registerScreenActive ? <Register /> : <Login />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Global Footer anchor standard layout */}
        <footer className="w-full py-8 px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-4 bg-white dark:bg-[#1a2333] border-t border-[#c3c6d6]/20 transition-all text-xs text-[#737685] dark:text-[#c3c6d6]">
          <span>© 2026 Health Care Institutional. All rights reserved.</span>
          <div className="flex gap-6 select-none font-semibold">
            <a href="#" className="hover:text-[#0052cc] transition-colors" onClick={(e) => { e.preventDefault(); alert('Política de Privacidade da Health Care.'); }}>Política de Privacidade</a>
            <a href="#" className="hover:text-[#0052cc] transition-colors" onClick={(e) => { e.preventDefault(); alert('Termos de Serviço do Portal Health Care.'); }}>Termos de Serviço</a>
            <a href="#" className="hover:text-[#0052cc] transition-colors" onClick={(e) => { e.preventDefault(); alert('Suporte da Health Care: suporte@healthcare.com'); }}>Suporte ao Contato</a>
          </div>
        </footer>
      </div>
    );
  }

  // 1.5. Block access if Email is not Verified on Firebase
  if (!emailVerified) {
    return <VerifyEmail />;
  }

  // 2. Authenticated Portal State
  return (
    <div className="min-h-screen bg-[#faf9ff] dark:bg-[#0b111b] flex transition-colors duration-300">
      
      {/* Persistent Left Sidebar menu on Desktop */}
      <Sidebar />

      {/* Main Column */}
      <div className="flex-grow flex flex-col min-w-0 min-h-screen pb-20 md:pb-0 justify-between">
        <div>
          {/* Top Navbar Header */}
          <Header />

          {/* Render Active view page with fluid motion animation */}
          <main>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {renderActiveView()}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* Grid Institutional Footer */}
        <footer className="w-full py-8 px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-4 bg-white dark:bg-[#1a2333] border-t border-[#c3c6d6]/20 transition-all text-xs text-[#737685] dark:text-[#c3c6d6] select-none mt-16">
          <span>© 2026 Health Care Institutional. All rights reserved.</span>
          <div className="flex gap-6 font-semibold">
            <a href="#" className="hover:text-[#0052cc] transition-colors" onClick={(e) => { e.preventDefault(); alert('Política de Privacidade da Health Care.'); }}>Política de Privacidade</a>
            <a href="#" className="hover:text-[#0052cc] transition-colors" onClick={(e) => { e.preventDefault(); alert('Termos de Serviço do Portal Health Care.'); }}>Termos de Serviço</a>
            <a href="#" className="hover:text-[#0052cc] transition-colors" onClick={(e) => { e.preventDefault(); alert('Suporte da Health Care: suporte@healthcare.com'); }}>Suporte ao Contato</a>
          </div>
        </footer>

        {/* Sticky Mobile Navigation Tabs */}
        <BottomNav />
      </div>
    </div>
  );
};

export default function App() {
  return (
    <HealthProvider>
      <AppContent />
    </HealthProvider>
  );
}
