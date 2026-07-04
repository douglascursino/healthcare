import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { HeartPulse, User, Mail, Lock, CheckCircle2, ArrowLeft } from 'lucide-react';

export const Register: React.FC = () => {
  const { registerUser, setRegisterScreenActive } = useHealth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agree, setAgree] = useState(false);
  
  const [errorText, setErrorText] = useState('');
  const [successText, setSuccessText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');
    setSuccessText('');
    setLoading(true);

    if (!name.trim()) {
      setErrorText('Por favor, digite seu nome completo.');
      setLoading(false);
      return;
    }

    if (!email.includes('@')) {
      setErrorText('Por favor, digite um e-mail válido.');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setErrorText('A senha deve conter no mínimo 6 dígitos.');
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setErrorText('As senhas não coincidem.');
      setLoading(false);
      return;
    }

    if (!agree) {
      setErrorText('Você deve aceitar os Termos e Condições para prosseguir.');
      setLoading(false);
      return;
    }

    try {
      const worked = await registerUser(name, email, password);
      if (worked) {
        setSuccessText('Sua conta foi criada com sucesso! Redirecionando...');
      } else {
        setErrorText('Este e-mail já está cadastrado no sistema.');
      }
    } catch (error: any) {
      console.error('Erro no registro:', error);
      setErrorText(error.message || 'Erro ao criar sua conta. Por favor, tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg bg-white dark:bg-[#1a2333] border border-[#c3c6d6]/20 rounded-xl shadow-lg select-none overflow-hidden mx-4 animate-fade-in transition-all duration-300">
      
      {/* Upper registration context wrapper */}
      <div className="p-6 md:p-8">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-[#0052cc] rounded-2xl flex items-center justify-center text-white shadow-md mb-3">
            <HeartPulse className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-[#051a3e] dark:text-white font-sans tracking-tight">
            Criar sua Conta
          </h1>
          <p className="text-xs text-[#737685] dark:text-[#c3c6d6] font-sans mt-1">
            Inscreva-se na rede médica profissional e acompanhe sua biometria
          </p>
        </div>

        {/* Input Form Fields */}
        <form className="space-y-5" onSubmit={handleSubmit}>
          
          {/* Full Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-[#737685] dark:text-[#c3c6d6] tracking-wider uppercase">NOME COMPLETO</label>
            <div className="relative">
              <input
                type="text"
                className="w-full h-11 pl-10 pr-4 border border-[#c3c6d6] dark:border-[#2d3a4f] rounded-lg bg-transparent dark:text-white focus:border-[#0052cc] focus:ring-4 focus:ring-[#0052cc]/10 transition-all outline-none font-sans text-sm"
                placeholder="ex: João da Silva"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <User className="w-4 h-4 text-[#737685] absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Email Address */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-[#737685] dark:text-[#c3c6d6] tracking-wider uppercase">ENDEREÇO DE EMAIL</label>
            <div className="relative">
              <input
                type="email"
                className="w-full h-11 pl-10 pr-4 border border-[#c3c6d6] dark:border-[#2d3a4f] rounded-lg bg-transparent dark:text-white focus:border-[#0052cc] focus:ring-4 focus:ring-[#0052cc]/10 transition-all outline-none font-sans text-sm"
                placeholder="ex: name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Mail className="w-4 h-4 text-[#737685] absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Password confirmation row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-[#737685] dark:text-[#c3c6d6] tracking-wider uppercase">SENHA</label>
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

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-[#737685] dark:text-[#c3c6d6] tracking-wider uppercase">CONFIRMAR SENHA</label>
              <div className="relative">
                <input
                  type="password"
                  className="w-full h-11 pl-10 pr-4 border border-[#c3c6d6] dark:border-[#2d3a4f] rounded-lg bg-transparent dark:text-white focus:border-[#0052cc] focus:ring-4 focus:ring-[#0052cc]/10 transition-all outline-none font-sans text-sm"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <CheckCircle2 className="w-4 h-4 text-[#737685] absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {/* Terms checkbox check */}
          <div className="flex items-center gap-2 select-none">
            <input
              type="checkbox"
              id="agree-checkbox"
              className="rounded border-[#c3c6d6] dark:border-[#2d3a4f] text-[#0052cc] focus:ring-[#0052cc] h-4 w-4 bg-transparent outline-none cursor-pointer"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
            />
            <label htmlFor="agree-checkbox" className="text-xs text-[#737685] dark:text-[#c3c6d6] cursor-pointer">
              Eu concordo com os{' '}
              <a href="#" className="text-[#0052cc] font-semibold hover:underline" onClick={(e) => { e.preventDefault(); alert('Termos & Condições de Uso: Ao utilizar o portal Health Care, você concorda com o registro seguro de suas informações biométricas e o cumprimento das diretrizes de privacidade de dados.'); }}>
                Termos &amp; Condições
              </a>
            </label>
          </div>

          {/* Verification status output */}
          {errorText && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-300 text-xs font-semibold rounded-lg border border-rose-200/20">
              {errorText}
            </div>
          )}
          {successText && (
            <div className="p-3 bg-emerald-50 dark:bg-[#e2fbf0]/20 text-[#006b55] dark:text-[#6dfad2] text-xs font-semibold rounded-lg border border-[#6dfad2]/20">
              {successText}
            </div>
          )}

          {/* Submit Sign up button trigger */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-[#0052cc] hover:bg-[#003d9b] text-white font-bold rounded-lg shadow-md hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              'Cadastrar-se'
            )}
          </button>
        </form>

        {/* Divider separation */}
        <div className="relative flex items-center my-6 select-none">
          <div className="flex-grow border-t border-[#c3c6d6]/20"></div>
          <span className="flex-shrink mx-4 text-xs font-bold text-[#737685] tracking-widest uppercase">JÁ TEM UMA CONTA?</span>
          <div className="flex-grow border-t border-[#c3c6d6]/20"></div>
        </div>

        {/* Navigation Return to Login anchor */}
        <div className="text-center select-none">
          <button
            onClick={() => setRegisterScreenActive(false)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0052cc] hover:underline bg-transparent border-none cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar ao Login
          </button>
        </div>
      </div>

      {/* Compliance / Badge system footer stamp */}
      <div className="bg-[#f1f3ff] dark:bg-[#1a2333] border-t border-[#c3c6d6]/20 px-6 py-3 flex justify-center items-center gap-5">
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          Sistema Seguro
        </div>
        <div className="w-px h-4 bg-[#c3c6d6]/40"></div>
        <span className="text-[10px] font-bold text-[#737685] dark:text-[#c3c6d6]">
          Compatível com HIPAA
        </span>
      </div>
    </div>
  );
};
