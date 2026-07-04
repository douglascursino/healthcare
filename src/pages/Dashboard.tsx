import React from 'react';
import { useHealth } from '../context/HealthContext';
import { MeasurementRecord, BmiStatus } from '../types';
import { 
  TrendingDown, 
  TrendingUp, 
  ClipboardCheck, 
  Weight, 
  Heart, 
  History, 
  MoreVertical, 
  Trash2, 
  ChevronRight, 
  PlusCircle, 
  Dumbbell
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

export const Dashboard: React.FC = () => {
  const { records, navTo, deleteRecord, currentUser } = useHealth();

  // Pick the most recent record
  const latestRecord = records[0]; 
  
  // Calculate BMI point difference compared to previous recording
  const getBmiPointDiff = () => {
    if (records.length < 2) return { diff: 0, trend: 'none' };
    const latest = records[0].bmi;
    const prev = records[1].bmi;
    const diff = parseFloat((latest - prev).toFixed(1));
    return {
      diff: Math.abs(diff),
      trend: diff < 0 ? 'down' : diff > 0 ? 'up' : 'stable'
    };
  };

  // Calculate weight difference compared to previous recording (loss/gain)
  const getWeightDiff = () => {
    if (records.length < 2) return { diff: 0, scale: 'none' };
    const latest = records[0].weight;
    const prev = records[1].weight;
    const diff = parseFloat((latest - prev).toFixed(1));
    return {
      diff,
      absDiff: Math.abs(diff),
      scale: diff < 0 ? 'loss' : diff > 0 ? 'gain' : 'stable'
    };
  };

  // Calculate composite Health Score dynamically (Base is 90; penalties or bonuses based on healthy BMI)
  const calculateHealthScore = () => {
    if (!latestRecord) return 92; // default standard score
    const currentBmi = latestRecord.bmi;
    if (currentBmi >= 18.5 && currentBmi <= 24.9) {
      // Healthy status is high-grade
      const score = 100 - Math.abs(currentBmi - 21.7) * 2;
      return Math.min(Math.round(score), 100);
    } else {
      // Deviants get a proportional penalty
      const distance = currentBmi < 18.5 ? 18.5 - currentBmi : currentBmi - 24.9;
      const score = 88 - distance * 3.5;
      return Math.max(Math.round(score), 40);
    }
  };

  // Status badge styling helper
  const getStatusStyle = (status: BmiStatus) => {
    switch (status) {
      case 'Underweight':
        return 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-300 border border-blue-200/20';
      case 'Healthy':
        return 'bg-[#e2fbf0] dark:bg-[#003d18]/40 text-[#006b55] dark:text-[#6dfad2] border border-[#6dfad2]/20';
      case 'Overweight':
        return 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-300 border border-amber-200/20';
      case 'Obese':
        return 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 border border-rose-200/20';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusDotColor = (status: BmiStatus) => {
    switch (status) {
      case 'Underweight': return 'bg-blue-500';
      case 'Healthy': return 'bg-[#008d6d]';
      case 'Overweight': return 'bg-amber-500';
      case 'Obese': return 'bg-rose-500';
      default: return 'bg-gray-500';
    }
  };

  const bmiDiffData = getBmiPointDiff();
  const weightDiffData = getWeightDiff();
  const healthScore = calculateHealthScore();

  // Create clean dataset for AreaChart. Ensure it's chronological (earliest to latest)
  // Recharts needs entries reversed or sorted.
  const chartData = [...records]
    .slice(0, 6) // limited to last 6 entries
    .reverse()
    .map(record => {
      const parts = record.date.split('-');
      let label = record.date;
      if (parts.length === 3) {
        // Date parsing to month translation
        const monthNum = parseInt(parts[1], 10);
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        label = months[monthNum - 1] || label;
      }
      return {
        name: label,
        bmi: record.bmi,
        weight: record.weight,
      };
    });

  // If there are no chart series computed, add mock series matching Douglas's timeline
  const finalChartData = chartData.length > 0 ? chartData : [
    { name: 'Jan', bmi: 23.8, weight: 77.1 },
    { name: 'Feb', bmi: 23.5, weight: 76.1 },
    { name: 'Mar', bmi: 23.1, weight: 74.8 },
    { name: 'Apr', bmi: 22.9, weight: 74.2 },
    { name: 'May', bmi: 22.6, weight: 73.2 },
    { name: 'Jun', bmi: 22.4, weight: 72.5 },
  ];

  return (
    <div className="flex-grow p-4 md:p-12 space-y-10 max-w-7xl mx-auto w-full select-none">
      {/* Welcome banner segment */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#051a3e] dark:text-white leading-tight font-sans tracking-tight">
            Olá, {currentUser?.name || 'douglasawake'}
          </h1>
          <p className="text-sm md:text-base text-[#737685] dark:text-[#c3c6d6] mt-1 font-sans">
            Aqui está a visão geral de sua saúde e a evolução física do seu índice corporal.
          </p>
        </div>
        <button
          onClick={() => navTo('bmi-calculator')}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0052cc] hover:bg-[#003d9b] text-white font-semibold text-sm transition-all duration-200 shadow-md active:scale-95 cursor-pointer self-start md:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          Nova Medição
        </button>
      </section>

      {/* Summary Bento Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Statistics 1: BMI Card */}
        <div className="bg-white dark:bg-[#1a2333] border border-[#c3c6d6]/20 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-[#0052cc]/10 rounded-lg flex items-center justify-center text-[#0052cc] dark:text-[#a0c0ff]">
              <ClipboardCheck className="w-6 h-6" />
            </div>
            {latestRecord && (
              <span className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full ${getStatusStyle(latestRecord.status)}`}>
                {latestRecord.status}
              </span>
            )}
          </div>
          <p className="text-xs font-bold text-[#737685] dark:text-[#c3c6d6] tracking-wider uppercase mb-1">Último IMC Registrado</p>
          <h3 className="text-3xl font-black text-[#051a3e] dark:text-white">
            {latestRecord ? latestRecord.bmi : '--'}
          </h3>
          <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-[#006b55] dark:text-[#6dfad2]">
            {bmiDiffData.trend === 'down' ? (
              <>
                <TrendingDown className="w-4 h-4 text-[#006b55]" />
                <span>menos {bmiDiffData.diff} pontos desde o último registro</span>
              </>
            ) : bmiDiffData.trend === 'up' ? (
              <>
                <TrendingUp className="w-4 h-4 text-rose-500" />
                <span className="text-rose-500">mais {bmiDiffData.diff} pontos desde o último registro</span>
              </>
            ) : (
              <>
                <History className="w-4 h-4 text-gray-400" />
                <span className="text-gray-400">Insira registros para analisar tendências</span>
              </>
            )}
          </div>
        </div>

        {/* Statistics 2: Weight change Card */}
        <div className="bg-white dark:bg-[#1a2333] border border-[#c3c6d6]/20 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950/20 rounded-lg flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Weight className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-bold text-[#737685] dark:text-[#c3c6d6] uppercase bg-gray-50 dark:bg-[#20293a] px-3 py-1.5 rounded-full">
              Últimos 30 dias
            </span>
          </div>
          <p className="text-xs font-bold text-[#737685] dark:text-[#c3c6d6] tracking-wider uppercase mb-1">Alteração de Peso</p>
          <h3 className="text-3xl font-black text-[#051a3e] dark:text-white">
            {latestRecord ? (
              <>
                {latestRecord.weight} <span className="text-sm font-semibold text-[#737685]">kg</span>
              </>
            ) : (
              '--'
            )}
          </h3>
          <div className="mt-4 flex items-center gap-1.5 text-xs font-bold">
            {weightDiffData.scale === 'loss' ? (
              <>
                <TrendingDown className="w-4 h-4 text-[#006b55]" />
                <span className="text-[#006b55]">- {weightDiffData.absDiff} kg desde a última medição</span>
              </>
            ) : weightDiffData.scale === 'gain' ? (
              <>
                <TrendingUp className="w-4 h-4 text-indigo-600" />
                <span className="text-indigo-600">+ {weightDiffData.absDiff} kg desde a última medição</span>
              </>
            ) : (
              <>
                <Dumbbell className="w-4 h-4 text-[#737685]" />
                <span className="text-[#737685]">Peso ideal e sob controle contínuo</span>
              </>
            )}
          </div>
        </div>

        {/* Statistics 3: Health score performance Progress bar */}
        <div className="bg-white dark:bg-[#1a2333] border border-[#c3c6d6]/20 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-rose-50 dark:bg-rose-950/20 rounded-lg flex items-center justify-center text-rose-600 dark:text-rose-400">
              <Heart className="w-6 h-6" />
            </div>
          </div>
          <p className="text-xs font-bold text-[#737685] dark:text-[#c3c6d6] tracking-wider uppercase mb-1">Pontuação de Fitness Corporal</p>
          <h3 className="text-3xl font-black text-[#051a3e] dark:text-white">
            {healthScore}<span className="text-sm font-semibold text-[#737685]">/100</span>
          </h3>
          <div className="mt-4">
            <div className="w-full bg-[#e9edff] dark:bg-[#2c374e] rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-[#0052cc] rounded-full h-1.5 transition-all duration-500" 
                style={{ width: `${healthScore}%` }}
              ></div>
            </div>
          </div>
        </div>
      </section>

      {/* Chart Section */}
      <section className="bg-white dark:bg-[#1a2333] border border-[#c3c6d6]/20 rounded-xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div>
            <h4 className="text-lg font-extrabold text-[#051a3e] dark:text-white font-sans">Evolução do Histórico</h4>
            <p className="text-xs md:text-sm text-[#737685] dark:text-[#c3c6d6] font-sans">Acompanhamento bivalente do Peso corporal e Índice de Massa Corporal (IMC)</p>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#0052cc]"></span>
                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Evolução do IMC</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#10b981]"></span>
                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Evolução do Peso (kg)</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2 bg-[#f1f3ff] dark:bg-[#20293a] p-1 rounded-lg">
            <button className="px-4 py-1.5 rounded-md bg-white dark:bg-[#1a2333] shadow-sm text-[#0052cc] dark:text-white font-bold text-xs cursor-pointer">
              Últimos 6 meses
            </button>
          </div>
        </div>
        <div className="w-full h-80 relative overflow-hidden">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={finalChartData}
              margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
            >
              <defs>
                <linearGradient id="bmiGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0052cc" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#0052cc" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" opacity={0.3} vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="#737685" 
                tickLine={false} 
                axisLine={false} 
                tick={{ fontSize: 11, fontWeight: 500 }}
              />
              <YAxis 
                yAxisId="left"
                domain={['dataMin - 1', 'dataMax + 1']}
                stroke="#0052cc" 
                tickLine={false} 
                axisLine={false}
                tick={{ fontSize: 11, fontWeight: 500 }}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                domain={['dataMin - 5', 'dataMax + 5']}
                stroke="#10b981" 
                tickLine={false} 
                axisLine={false}
                tick={{ fontSize: 11, fontWeight: 500 }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#051a3e', 
                  borderRadius: '12px', 
                  color: '#fff', 
                  fontSize: '12px',
                  border: 'none',
                  padding: '10px 14px',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Area 
                yAxisId="left"
                type="monotone" 
                dataKey="bmi" 
                name="IMC"
                stroke="#0052cc" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#bmiGradient)"
                activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
              />
              <Area 
                yAxisId="right"
                type="monotone" 
                dataKey="weight" 
                name="Peso"
                stroke="#10b981" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#weightGradient)"
                activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Measurement Table */}
      <section className="bg-white dark:bg-[#1a2333] border border-[#c3c6d6]/20 rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-[#c3c6d6]/20 flex justify-between items-center">
          <h4 className="text-base md:text-lg font-bold text-[#051a3e] dark:text-white font-sans">Registros Recentes</h4>
          <span className="text-xs text-[#737685] bg-[#f1f3ff] dark:bg-[#20293a] px-3 py-1 rounded-full font-bold">
            Total: {records.length} medições
          </span>
        </div>
        
        {records.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <ClipboardCheck className="w-12 h-12 text-[#737685] opacity-20 mb-3" />
            <p className="text-sm font-semibold text-[#737685] dark:text-[#c3c6d6]">Você ainda não tem medições inseridas.</p>
            <p className="text-xs text-[#737685] mt-1">Calcule o seu IMC agora mesmo para preencher seu painel médico.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#f1f3ff] dark:bg-[#20293a] text-[#737685] dark:text-[#c3c6d6] text-xs font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-bold">Data</th>
                  <th className="px-6 py-4 font-bold">Peso</th>
                  <th className="px-6 py-4 font-bold">Altura (M)</th>
                  <th className="px-6 py-4 font-bold">Índice IMC</th>
                  <th className="px-6 py-4 font-bold">Status</th>
                  <th className="px-6 py-4 font-bold text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c3c6d6]/15">
                {records.map((record) => {
                  // Format dates nicely
                  const dateObj = new Date(record.date + 'T00:00:00');
                  const formattedDate = dateObj.toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric'
                  });

                  return (
                    <tr key={record.id} className="hover:bg-slate-50 dark:hover:bg-[#20293a]/30 transition-colors h-[56px] text-sm text-[#434654] dark:text-[#c3c6d6]">
                      <td className="px-6 py-4 font-semibold text-[#051a3e] dark:text-white">
                        {formattedDate}
                      </td>
                      <td className="px-6 py-4">{record.weight} kg</td>
                      <td className="px-6 py-4">{record.height} m</td>
                      <td className="px-6 py-4 font-bold text-[#0052cc] dark:text-[#a0c0ff]">{record.bmi}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${getStatusStyle(record.status)}`}>
                          <span className={`w-1.5 h-1.5 rounded-full mr-2 ${getStatusDotColor(record.status)}`}></span>
                          {record.status === 'Underweight' && 'Abaixo do peso'}
                          {record.status === 'Healthy' && 'Saudável'}
                          {record.status === 'Overweight' && 'Acima do peso'}
                          {record.status === 'Obese' && 'Obesidade'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => deleteRecord(record.id)}
                          className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-full transition-colors active:scale-90 cursor-pointer inline-flex items-center justify-center"
                          title="Remover medição"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
