import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { HeartPulse, Mail, Lock, ArrowRight, Chrome, Database, WifiOff } from 'lucide-react';

export const Login: React.FC = () => {
  const { loginUser, loginWithGoogle, setRegisterScreenActive, isFirebaseActive } = useHealth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorText, setErrorText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');
    setLoading(true);

    if (!email.includes('@')) {
      setErrorText('Por favor, insira um e-mail válido institucional.');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setErrorText('A senha deve conter no mínimo 6 caracteres.');
      setLoading(false);
      return;
    }

    try {
      const success = await loginUser(email, password);
      if (!success) {
        setErrorText('E-mail ou senha incorretos. Por favor, verifique seus dados ou tente fazer login com o Google.');
      }
    } catch (error: any) {
      console.error('Erro no login:', error);
      setErrorText(error.message || 'E-mail ou senha inválidos. Por favor, verifique seus dados.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorText('');
    setLoading(true);
    try {
      await loginWithGoogle();
    } catch (error: any) {
      console.error('Erro no login com Google:', error);
      setErrorText(error.message || 'Houve um erro ao tentar fazer login com a conta Google.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white dark:bg-[#1a2333] border border-[#c3c6d6]/20 rounded-xl shadow-lg p-6 md:p-8 select-none mx-4 animate-fade-in transition-all duration-300 relative">
      {/* Brand logo & prompt */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-16 h-16 bg-[#0052cc] rounded-2xl flex items-center justify-center text-white shadow-md mb-3">
          <HeartPulse className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-black text-[#051a3e] dark:text-white font-sans tracking-tight">
          Entrar no Portal
        </h1>
        <p className="text-xs text-[#737685] dark:text-[#c3c6d6] font-sans mt-1">
          Acesse suas estatísticas de saúde e medições corporais
        </p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        {/* Email Field */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-bold text-[#737685] dark:text-[#c3c6d6] tracking-wider uppercase">EMAIL INSTITUCIONAL</label>
          <div className="relative">
            <input
              type="email"
              className="w-full h-11 pl-10 pr-4 border border-[#c3c6d6] dark:border-[#2d3a4f] rounded-lg bg-transparent dark:text-white focus:border-[#0052cc] focus:ring-4 focus:ring-[#0052cc]/10 transition-all outline-none font-sans text-sm"
              placeholder="seu-nome@healthcare.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Mail className="w-4 h-4 text-[#737685] absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Password Field */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between items-center">
            <label className="text-[11px] font-bold text-[#737685] dark:text-[#c3c6d6] tracking-wider uppercase">SENHA</label>
            <a href="#" className="text-xs font-semibold text-[#0052cc] hover:underline" onClick={(e) => { e.preventDefault(); alert('Por favor, entre em contato com o suporte ou use o login do Google para redefinir sua senha.'); }}>
              Esqueceu?
            </a>
          </div>
          <div className="relative">
            <input
              type="password"
              className="w-full h-11 pl-10 pr-4 border border-[#c3c6d6] dark:border-[#2d3a4f] rounded-lg bg-transparent dark:text-white focus:border-[#0052cc] focus:ring-4 focus:ring-[#0052cc]/10 transition-all outline-none font-sans text-sm"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Lock className="w-4 h-4 text-[#737685] absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Local Error Feedback */}
        {errorText && (
          <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-300 text-xs font-semibold rounded-lg border border-rose-200/20">
            {errorText}
          </div>
        )}

        {/* Action Button submit triggers */}
        <div className="space-y-4">
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-[#0052cc] hover:bg-[#003d9b] text-white font-bold rounded-lg shadow-md hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                Entrar no Portal
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Sibling Or Break */}
          <div className="relative flex items-center py-2 select-none">
            <div className="flex-grow border-t border-[#c3c6d6]/20"></div>
            <span className="flex-shrink mx-4 text-xs font-bold text-[#737685] tracking-widest uppercase">OU</span>
            <div className="flex-grow border-t border-[#c3c6d6]/20"></div>
          </div>

          {/* Google Login button indicator */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full h-11 bg-[#e9f2ff] hover:bg-[#d5e6ff] text-[#0052cc] dark:text-[#a0c0ff] dark:bg-[#1a2333] dark:border dark:border-[#0052cc]/30 font-bold rounded-lg flex items-center justify-center gap-2.5 transition-all duration-200 active:scale-[0.98] cursor-pointer disabled:opacity-55"
          >
            <Chrome className="w-4 h-4 shrink-0" />
            Entrar com o Google
          </button>
        </div>
      </form>

      {/* Navigation toggle trigger link */}
      <div className="mt-8 text-center select-none">
        <p className="text-xs text-[#737685] dark:text-[#c3c6d6]">
          Novo no Health Care?{' '}
          <button
            onClick={() => setRegisterScreenActive(true)}
            className="text-[#0052cc] hover:underline font-bold bg-transparent p-0 border-none cursor-pointer"
          >
            Criar uma conta
          </button>
        </p>
      </div>
    </div>
  );
};
