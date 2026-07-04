import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { HeartPulse, ShieldAlert, BadgeCheck, Stethoscope } from 'lucide-react';
import { BmiStatus } from '../types';

export const BmiCalculator: React.FC = () => {
  const { addRecord, records } = useHealth();
  
  // Local form state
  const [height, setHeight] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [age, setAge] = useState<string>('25');
  const [date, setDate] = useState<string>(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });

  // Highlight/Result indicators
  const [calculatedBmi, setCalculatedBmi] = useState<number | null>(null);
  const [resultStatus, setResultStatus] = useState<BmiStatus | null>(null);
  const [errorText, setErrorText] = useState<string>('');

  // Submit and compute
  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');

    const hNum = parseFloat(height);
    const wNum = parseFloat(weight);
    const aNum = parseInt(age, 10);

    if (isNaN(hNum) || hNum <= 0 || hNum > 3) {
      setErrorText('Por favor, insira uma altura válida em metros (ex: 1.75)');
      return;
    }
    if (isNaN(wNum) || wNum <= 0 || wNum > 500) {
      setErrorText('Por favor, insira um peso válido em quilogramas (ex: 72)');
      return;
    }
    if (isNaN(aNum) || aNum <= 0 || aNum > 120) {
      setErrorText('Por favor, indique uma idade válida (de 1 a 120)');
      return;
    }
    if (!date) {
      setErrorText('Por favor, selecione a data do registro');
      return;
    }

    // Do the real math
    const rawBmi = wNum / (hNum * hNum);
    const roundedBmi = parseFloat(rawBmi.toFixed(1));
    
    // Set local states
    setCalculatedBmi(roundedBmi);
    
    let status: BmiStatus = 'Healthy';
    if (roundedBmi < 18.5) {
      status = 'Underweight';
    } else if (roundedBmi < 25) {
      status = 'Healthy';
    } else if (roundedBmi < 30) {
      status = 'Overweight';
    } else {
      status = 'Obese';
    }
    setResultStatus(status);

    // Save persistent record
    addRecord(hNum, wNum, aNum, date);
  };

  // Maps BMI value to a percentage on the gauge circle (min 10, max 45)
  const getGaugePercentage = () => {
    if (calculatedBmi === null) return 0;
    const minBmi = 10;
    const maxBmi = 45;
    const bounded = Math.min(Math.max((calculatedBmi - minBmi) / (maxBmi - minBmi), 0), 1);
    return bounded;
  };

  // Circular math for stroke offset: Radius = 44, Circumference = 2 * PI * R = 276.4
  const strokeDasharray = 276.4;
  const strokeDashoffset = strokeDasharray - (getGaugePercentage() * strokeDasharray);

  // Status-based formatting
  const getStatusConfig = (status: BmiStatus | null) => {
    if (!status) return null;
    switch (status) {
      case 'Underweight':
        return {
          title: 'Abaixo do peso',
          style: 'bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300',
          desc: 'Seu IMC está abaixo de 18.5. Considere consultar um médico ou nutricionista para um plano alimentar equilibrado.',
          icon: <ShieldAlert className="w-4 h-4 text-blue-600" />
        };
      case 'Healthy':
        return {
          title: 'Peso Saudável',
          style: 'bg-[#e2fbf0] dark:bg-[#003d18]/40 text-[#006b55] dark:text-[#6dfad2]',
          desc: 'Parabéns! Seu IMC está na faixa saudável de 18.5 a 24.9. Continue mantendo seus hábitos de nutrição e exercícios!',
          icon: <BadgeCheck className="w-4 h-4 text-emerald-600" />
        };
      case 'Overweight':
        return {
          title: 'Sobrepeso',
          style: 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300',
          desc: 'Seu IMC está entre 25.0 e 29.9. Focar em alimentação balanceada e atividade física diária promove melhorias metabólicas.',
          icon: <ShieldAlert className="w-4 h-4 text-amber-500" />
        };
      case 'Obese':
        return {
          title: 'Obesidade',
          style: 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300',
          desc: 'Seu IMC está acima de 30.0. Recomendamos agendar uma consulta com especialistas para estruturação de metas corporais saudáveis.',
          icon: <ShieldAlert className="w-4 h-4 text-rose-600" />
        };
    }
  };

  const statusConfig = getStatusConfig(resultStatus);

  return (
    <div className="flex-grow p-4 md:p-12 max-w-7xl mx-auto w-full select-none">
      <section className="mb-10">
        <h2 className="text-2xl md:text-3xl font-extrabold text-[#051a3e] dark:text-white leading-tight font-sans tracking-tight mb-2">
          Calculadora de IMC
        </h2>
        <p className="text-sm md:text-base text-[#737685] dark:text-[#c3c6d6] font-sans">
          Insira suas métricas biométricas para acompanhar seu estado físico geral e obter diagnósticos instantâneos.
        </p>
      </section>

      {/* Grid Layout spacing */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Calculations Form Column */}
        <div className="lg:col-span-7 bg-white dark:bg-[#1a2333] border border-[#c3c6d6]/20 rounded-xl p-6 md:p-8 shadow-sm">
          <form className="space-y-6" onSubmit={handleCalculate}>
            
            {/* Input Row 1 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1.5ClassName">
                <label className="text-xs font-bold text-[#737685] dark:text-[#c3c6d6] tracking-wider uppercase">ALTURA (M)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.5"
                  max="3"
                  className="w-full h-11 px-4 border border-[#c3c6d6] dark:border-[#2d3a4f] rounded-lg bg-transparent dark:text-white focus:border-[#0052cc] focus:ring-4 focus:ring-[#0052cc]/10 transition-all outline-none font-sans text-sm"
                  placeholder="ex: 1.75"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  required
                />
              </div>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#737685] dark:text-[#c3c6d6] tracking-wider uppercase">PESO (KG)</label>
                <input
                  type="number"
                  step="0.1"
                  min="2"
                  max="500"
                  className="w-full h-11 px-4 border border-[#c3c6d6] dark:border-[#2d3a4f] rounded-lg bg-transparent dark:text-white focus:border-[#0052cc] focus:ring-4 focus:ring-[#0052cc]/10 transition-all outline-none font-sans text-sm"
                  placeholder="ex: 72"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Input Row 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#737685] dark:text-[#c3c6d6] tracking-wider uppercase">IDADE</label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  className="w-full h-11 px-4 border border-[#c3c6d6] dark:border-[#2d3a4f] rounded-lg bg-transparent dark:text-white focus:border-[#0052cc] focus:ring-4 focus:ring-[#0052cc]/10 transition-all outline-none font-sans text-sm"
                  placeholder="25"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#737685] dark:text-[#c3c6d6] tracking-wider uppercase">DATA DO REGISTRO</label>
                <input
                  type="date"
                  className="w-full h-11 px-4 border border-[#c3c6d6] dark:border-[#2d3a4f] rounded-lg bg-transparent dark:text-white focus:border-[#0052cc] focus:ring-4 focus:ring-[#0052cc]/10 transition-all outline-none font-sans text-sm"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Error messaging state */}
            {errorText && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-300 text-xs font-semibold rounded-lg border border-rose-200/20">
                {errorText}
              </div>
            )}

            <button
              type="submit"
              className="w-full md:w-auto px-8 h-11 bg-[#0052cc] hover:bg-[#003d9b] text-white font-semibold text-sm rounded-lg hover:brightness-110 active:scale-95 transition-all shadow-sm cursor-pointer"
            >
              Calcular Estado
            </button>
          </form>

          {/* About section underneath */}
          <div className="mt-10 pt-8 border-t border-[#c3c6d6]/30">
            <h4 className="text-base font-bold text-[#051a3e] dark:text-white mb-3">Sobre o Índice IMC</h4>
            <p className="text-xs md:text-sm text-[#737685] dark:text-[#c3c6d6] leading-relaxed">
              O Índice de Massa Corporal (IMC) é o indicador adotado pela Organização Mundial da Saúde (OMS) como modelo padrão internacional para rastrear a obesidade, desnutrição e faixas ideais de peso saudável. Calcula-se pela relação proporcional entre o peso do indivíduo (em kg) dividido pelo quadrado de sua altura correspondente (em metros) (peso / altura²).
            </p>
          </div>
        </div>

        {/* Right Side: Performance Outcome Circular Gauge */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-[#1a2333] border border-[#c3c6d6]/20 rounded-xl p-6 md:p-8 shadow-sm flex flex-col items-center text-center">
            <h3 className="text-xs font-bold text-[#737685] dark:text-[#c3c6d6] mb-8 uppercase tracking-widest font-sans">
              RESULTADO DO ÍNDICE CORPORAL
            </h3>
            
            {/* Visual Circular Gauge container */}
            <div className="relative w-48 h-48 mb-8">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                {/* Background track circle */}
                <circle 
                  className="text-slate-100 dark:text-[#2d3a4f]" 
                  cx="50" 
                  cy="50" 
                  fill="transparent" 
                  r="44" 
                  stroke="currentColor" 
                  strokeWidth="8"
                ></circle>
                {/* Active indicator track */}
                <circle 
                  className="text-[#0052cc] dark:text-[#a0c0ff] transition-all duration-700 ease-out" 
                  cx="50" 
                  cy="50" 
                  fill="transparent" 
                  r="44" 
                  stroke="currentColor" 
                  strokeDasharray={strokeDasharray} 
                  strokeDashoffset={strokeDashoffset} 
                  strokeLinecap="round" 
                  strokeWidth="8"
                ></circle>
              </svg>
              {/* Inner centering text content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-black text-[#0052cc] dark:text-white font-sans tracking-tight">
                  {calculatedBmi ?? '--'}
                </span>
                <span className="text-[10px] font-bold text-[#737685] tracking-wider uppercase mt-1">kg/m²</span>
              </div>
            </div>

            {/* Dynamic Status Badges / Message */}
            {statusConfig ? (
              <div className="flex flex-col items-center p-1 w-full animate-fade-in">
                <div className={`px-5 py-2 rounded-full text-xs font-bold font-sans mb-4 flex items-center gap-2 ${statusConfig.style}`}>
                  {statusConfig.icon}
                  {statusConfig.title}
                </div>
                <p className="text-xs md:text-sm text-[#737685] dark:text-[#c3c6d6] leading-relaxed max-w-sm">
                  {statusConfig.desc}
                </p>
              </div>
            ) : (
              <p className="text-xs md:text-sm text-[#737685] dark:text-[#c3c6d6] leading-relaxed">
                Insira sua altura e peso acima para visualizar o diagnóstico de sua composição corporal de forma analítica.
              </p>
            )}
          </div>

          {/* Patient Portal Health safety notification cards */}
          <div className="bg-gradient-to-br from-[#0052cc] to-[#003d9b] text-white rounded-xl p-6 relative overflow-hidden shadow-md">
            <div className="relative z-10">
              <h4 className="text-base font-extrabold flex items-center gap-2 mb-2 font-sans">
                <Stethoscope className="w-5 h-5 text-[#6dfad2]" />
                Recomendação Clínica
              </h4>
              <p className="text-xs opacity-90 leading-relaxed mb-4 font-sans">
                Seu progresso deve ser acompanhado periodicamente. Agende uma consulta com os nossos clínicos de referência para estruturar metas de nutrição personalizadas.
              </p>
              <button 
                onClick={() => alert('Solicitação de agendamento enviada com sucesso! Um profissional da nossa equipe entrará em contato em breve para confirmar seu horário.')}
                className="text-xs font-bold underline bg-transparent text-[#6dfad2] hover:text-white transition-all cursor-pointer border-none p-0"
              >
                Agende uma consulta online
              </button>
            </div>
            {/* Ambient vector shield icon overlay */}
            <div className="absolute -right-6 -bottom-6 opacity-10 text-white font-sans">
              <HeartPulse className="w-32 h-32" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
