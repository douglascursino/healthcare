import React, { useState, useEffect } from 'react';
import { useHealth } from '../context/HealthContext';
import { MailOpen, Send, RefreshCw, LogOut, HeartPulse } from 'lucide-react';

export const VerifyEmail: React.FC = () => {
  const { currentUser, sendVerification, reloadUser, logoutUser, toggleDarkMode, darkMode } = useHealth();
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [countdown, setCountdown] = useState(0);

  // Countdown timer for email resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleResend = async () => {
    if (countdown > 0) return;
    setResendLoading(true);
    setMessage(null);
    try {
      await sendVerification();
      setMessage({
        text: 'E-mail de verificação enviado com sucesso! Verifique sua caixa de entrada e spam.',
        type: 'success',
      });
      setCountdown(60); // 60s restriction to prevent spam
    } catch (error: any) {
      console.error(error);
      setMessage({
        text: error.message || 'Erro ao reenviar o e-mail. Tente novamente mais tarde.',
        type: 'error',
      });
    } finally {
      setResendLoading(false);
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    setMessage(null);
    try {
      await reloadUser();
      // Se já verificou, o estado emailVerified no contexto mudará automaticamente,
      // mudando a view principal em App.tsx
    } catch (error: any) {
      console.error(error);
      setMessage({
        text: 'Erro ao atualizar o status da conta. Tente novamente.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9ff] dark:bg-[#0b111b] flex flex-col justify-between transition-colors duration-300">
      
      {/* Navbar simplificada */}
      <header className="bg-white dark:bg-[#1a2333] shadow-sm flex justify-between items-center px-6 md:px-12 w-full h-16 shrink-0 select-none border-b border-[#c3c6d6]/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#0052cc] rounded-lg flex items-center justify-center text-white shrink-0">
            <HeartPulse className="w-4 h-4" />
          </div>
          <span className="font-sans text-base md:text-lg font-black text-[#003d9b] dark:text-[#a0c0ff]">
            Health Care
          </span>
        </div>
        
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-full hover:bg-[#f1f3ff] dark:hover:bg-[#20293a] text-[#0052cc] dark:text-[#a0c0ff] cursor-pointer transition-all active:scale-95"
        >
          {darkMode ? (
            <span className="text-xs font-bold uppercase tracking-wider">Modo Claro</span>
          ) : (
            <span className="text-xs font-bold uppercase tracking-wider">Modo Escuro</span>
          )}
        </button>
      </header>

      {/* Conteúdo principal */}
      <main className="flex-grow flex items-center justify-center py-10 px-4 relative overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-[#dae2ff]/30 dark:bg-[#003d9b]/10 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-[#6dfad2]/20 dark:bg-[#006b55]/10 rounded-full blur-3xl opacity-50"></div>

        <div className="w-full max-w-md bg-white dark:bg-[#1a2333] border border-[#c3c6d6]/20 rounded-2xl shadow-xl p-6 md:p-8 text-center animate-fade-in relative z-10">
          <div className="w-20 h-20 bg-amber-50 dark:bg-amber-950/40 border border-amber-200/50 dark:border-amber-900/30 rounded-3xl flex items-center justify-center text-amber-500 dark:text-amber-400 mx-auto mb-6">
            <MailOpen className="w-10 h-10 animate-bounce" />
          </div>

          <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight mb-2">
            Verifique seu e-mail
          </h2>
          
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
            Enviamos um link de confirmação para o endereço <strong className="text-gray-900 dark:text-white font-semibold break-all">{currentUser?.email}</strong>. 
            Você precisa confirmar seu e-mail para ter acesso ao portal de saúde.
          </p>

          {message && (
            <div className={`p-4 rounded-xl text-xs font-semibold mb-6 border text-left ${
              message.type === 'success' 
                ? 'bg-emerald-50 border-emerald-200/50 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-400' 
                : 'bg-rose-50 border-rose-200/50 text-rose-700 dark:bg-rose-950/20 dark:border-rose-900/30 dark:text-rose-400'
            }`}>
              {message.text}
            </div>
          )}

          {/* Grupo de ações principais */}
          <div className="flex flex-col gap-3">
            <button
              onClick={handleRefresh}
              disabled={loading || resendLoading}
              className="w-full h-12 bg-[#0052cc] hover:bg-[#003d9b] disabled:bg-[#0052cc]/50 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] cursor-pointer shadow-md shadow-[#0052cc]/20"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Verificando...' : 'Já verifiquei / Recarregar'}
            </button>

            <button
              onClick={handleResend}
              disabled={loading || resendLoading || countdown > 0}
              className="w-full h-11 bg-gray-50 dark:bg-gray-800/40 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200/60 dark:border-gray-700/50 disabled:opacity-60 text-gray-700 dark:text-gray-300 font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {countdown > 0 
                ? `Reenviar e-mail (${countdown}s)` 
                : resendLoading ? 'Enviando...' : 'Reenviar link de verificação'}
            </button>

            <div className="h-[1px] bg-gray-100 dark:bg-gray-800/80 my-2"></div>

            <button
              onClick={logoutUser}
              className="w-full h-11 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 border border-rose-100 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sair da conta
            </button>
          </div>
        </div>
      </main>

      <footer className="w-full py-6 px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-4 bg-white dark:bg-[#1a2333] border-t border-[#c3c6d6]/20 transition-all text-xs text-[#737685] dark:text-[#c3c6d6]">
        <span>© 2026 Health Care Institutional. All rights reserved.</span>
        <div className="flex gap-6 font-semibold">
          <span className="text-gray-400">Verificação obrigatória via Firebase Auth</span>
        </div>
      </footer>
    </div>
  );
};
