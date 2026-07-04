import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { User, Mail, ShieldAlert, BadgeCheck, Dumbbell, Save, RefreshCw } from 'lucide-react';

export const Settings: React.FC = () => {
  const { currentUser, logoutUser, records, clearAllRecords } = useHealth();
  
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [savedText, setSavedText] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedText('');
    
    if (currentUser) {
      currentUser.name = name;
      currentUser.email = email;
      localStorage.setItem('hc_user', JSON.stringify(currentUser));
      setSavedText('Perfil atualizado com sucesso no banco de dados local!');
      setTimeout(() => setSavedText(''), 3000);
    }
  };

  const handleClearHistory = async () => {
    if (window.confirm('Tem certeza de que deseja limpar todo o seu histórico de medições? Esta ação não pode ser desfeita.')) {
      try {
        await clearAllRecords();
        setSavedText('Histórico de medições resetado com sucesso no Firestore e armazenamento local!');
        setTimeout(() => setSavedText(''), 3000);
      } catch (error) {
        console.error('Erro ao resetar histórico:', error);
        alert('Erro ao resetar o histórico. Por favor, tente novamente.');
      }
    }
  };

  return (
    <div className="flex-grow p-4 md:p-12 max-w-4xl mx-auto w-full select-none animate-fade-in text-[#434654] dark:text-[#c3c6d6]">
      <section className="mb-10">
        <h2 className="text-2xl md:text-3xl font-extrabold text-[#051a3e] dark:text-white leading-tight font-sans tracking-tight mb-2">
          Configurações do Perfil
        </h2>
        <p className="text-xs md:text-sm text-[#737685] dark:text-[#c3c6d6] font-sans">
          Gerencie suas informações de cadastro clínico e configure preferências da conta local.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* Profile Card Summary */}
        <div className="md:col-span-1 bg-white dark:bg-[#1a2333] border border-[#c3c6d6]/20 rounded-xl p-6 flex flex-col items-center text-center shadow-sm">
          <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-[#0052cc]/20 mb-3 shrink-0">
            <img 
              src={currentUser?.avatarUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuClfWM7epzgjm72Oc8uETc986VNR7tv5N7AMW6SL5yd1WV5gdfBaGB7AUWwAilhl52MNkOaCrqz0iQB4lWwmAcpj3aKOydI4uBZbgOPd5tc_OJ8PiekKmu91O21s6JnJhP-zJcWfIZhJ4XOlChvrYmNNVmZMd08e4YkpRj4kzh6_e_n4uma6XoH8sex-WvHbnyhs0pHCgwXTPACDA3Em7CMFOyz59ucRL9Km1LOoefOFdart57c6Xg127nDRyrokHZS8PP_0uAEXpU'} 
              alt={currentUser?.name} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <h3 className="font-extrabold text-base text-[#051a3e] dark:text-white leading-tight">{currentUser?.name}</h3>
          <p className="text-xs text-[#737685] mb-4 mt-1">{currentUser?.email}</p>
          
          <div className="w-full bg-[#f1f3ff] dark:bg-[#20293a] rounded-lg p-3 text-left space-y-2 mt-2">
            <p className="text-xs font-bold text-[#737685]">Métricas Ativas</p>
            <div className="flex justify-between items-center text-xs">
              <span className="font-medium">Medições Salvas:</span>
              <span className="font-bold text-[#0052cc] dark:text-[#a0c0ff]">{records.length}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="font-medium">Tipo de Acesso:</span>
              <span className="font-bold text-emerald-600 flex items-center gap-1.5 uppercase tracking-wide text-[10px]">
                <BadgeCheck className="w-4 h-4 shrink-0" /> Paciente
              </span>
            </div>
          </div>

          <button 
            onClick={logoutUser}
            className="w-full mt-6 bg-[#f1f3ff] dark:bg-[#20293a] hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20 text-[#737685] font-bold text-xs py-2.5 rounded-lg transition-all cursor-pointer"
          >
            Sair da Conta
          </button>
        </div>

        {/* Change config form */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white dark:bg-[#1a2333] border border-[#c3c6d6]/20 rounded-xl p-6 shadow-sm">
            <h4 className="text-base font-bold text-[#051a3e] dark:text-white mb-6">Informações Pessoais</h4>
            
            <form onSubmit={handleSave} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#737685] dark:text-[#c3c6d6] tracking-wider uppercase">NOME COMPLETO</label>
                <div className="relative">
                  <input
                    type="text"
                    className="w-full h-11 pl-10 pr-4 border border-[#c3c6d6] dark:border-[#2d3a4f] rounded-lg bg-transparent dark:text-white focus:border-[#0052cc] focus:ring-4 focus:ring-[#0052cc]/10 transition-all outline-none font-sans text-sm"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                  <User className="w-4 h-4 text-[#737685] absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#737685] dark:text-[#c3c6d6] tracking-wider uppercase">ENDEREÇO DE EMAIL</label>
                <div className="relative">
                  <input
                    type="email"
                    className="w-full h-11 pl-10 pr-4 border border-[#c3c6d6] dark:border-[#2d3a4f] rounded-lg bg-transparent dark:text-white focus:border-[#0052cc] focus:ring-4 focus:ring-[#0052cc]/10 transition-all outline-none font-sans text-sm"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <Mail className="w-4 h-4 text-[#737685] absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {savedText && (
                <div className="p-3 bg-emerald-50 dark:bg-[#e2fbf0]/20 text-[#006b55] dark:text-[#6dfad2] text-xs font-semibold rounded-lg border border-[#6dfad2]/20">
                  {savedText}
                </div>
              )}

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 h-11 bg-[#0052cc] hover:bg-[#003d9b] text-white font-bold text-xs rounded-lg transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Salvar Alterações
              </button>
            </form>
          </div>

          {/* Secure / Advanced configuration options */}
          <div className="bg-white dark:bg-[#1a2333] border border-[#c3c6d6]/20 rounded-xl p-6 shadow-sm">
            <h4 className="text-base font-bold text-rose-600 dark:text-rose-400 mb-2">Zona de Perigo</h4>
            <p className="text-xs text-[#737685] dark:text-[#c3c6d6] mb-6">
              Ações irreversíveis do paciente. Use com plena atenção.
            </p>

            <button
              onClick={handleClearHistory}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-rose-600/30 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 font-bold text-xs transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Resetar Histórico Biométrico
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
