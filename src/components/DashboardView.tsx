import React, { useState, useMemo } from 'react';
import { 
  Users, 
  MapPin, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Calendar, 
  Clock, 
  UserPlus, 
  ChevronRight,
  ShieldAlert,
  ArrowUpRight,
  ArrowDownRight,
  Building,
  UserCheck,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Member, FinancialRecord, ChurchEvent, AuditLog, Church } from '../types';

interface DashboardViewProps {
  members: Member[];
  records: FinancialRecord[];
  events: ChurchEvent[];
  logs: AuditLog[];
  activeChurch: Church;
  allChurchesCount: number;
  onUpgradeClick?: () => void;
}

export default function DashboardView({
  members,
  records,
  events,
  logs,
  activeChurch,
  allChurchesCount,
  onUpgradeClick
}: DashboardViewProps) {
  const [chartHoverIndex, setChartHoverIndex] = useState<number | null>(null);

  // Filter entities according to active church (SaaS scope separation)
  const isSede = activeChurch.id === 'ch-matriz';
  const localMembers = members.filter(m => m.churchId === activeChurch.id);
  const localRecords = records.filter(r => r.churchId === activeChurch.id);
  const localEvents = events.filter(e => e.churchId === activeChurch.id);
  const localLogs = logs.filter(l => l.churchId === activeChurch.id);

  // Active church stats calculations
  const totalMembros = localMembers.length;
  const totalAtivos = localMembers.filter(m => m.status === 'ativo').length;
  const totalVisitantesRegulares = localMembers.filter(m => m.role === 'visitante_regular').length;

  // Monthly financials calculations (assuming July 2026 based on current system time)
  const currentMonth = '2026-06'; // Seed data resides in June mostly, let's calculate for entire record list
  const totalEntradas = localRecords
    .filter(r => r.type === 'receita')
    .reduce((sum, r) => sum + r.amount, 0);

  const totalSaidas = localRecords
    .filter(r => r.type === 'despesa')
    .reduce((sum, r) => sum + r.amount, 0);

  const saldoFinal = totalEntradas - totalSaidas;

  // Format currency helpers (BRL)
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  // Chart Data preparation: Revenues & Expenses for 6 months (Jan to Jun 2026)
  const monthsAbbr = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'];
  const revenuesByMonth = [3400, 4200, 5100, 4800, 6200, 0];
  const expensesByMonth = [1800, 2100, 2900, 2400, 3100, 0];

  // Map local records to feed the chart's current month (June 2026)
  revenuesByMonth[5] = localRecords.filter(r => r.type === 'receita').reduce((sum, r) => sum + r.amount, 0);
  expensesByMonth[5] = localRecords.filter(r => r.type === 'despesa').reduce((sum, r) => sum + r.amount, 0);

  // Find max chart value to calibrate SVG height scaling
  const maxVal = Math.max(...revenuesByMonth, ...expensesByMonth, 5000);

  // Calculate remaining trial days
  const trialDaysRemaining = useMemo(() => {
    if (!activeChurch.isTrial || !activeChurch.trialExpiresAt) return null;
    const expiry = new Date(activeChurch.trialExpiresAt).getTime();
    const now = Date.now();
    const diff = expiry - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  }, [activeChurch.isTrial, activeChurch.trialExpiresAt]);

  return (
    <div className="space-y-6" id="dashboard-view">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 flex items-center justify-center p-6 hidden md:flex">
          <Building className="w-48 h-48" />
        </div>
        <div className="relative z-10 space-y-2">
          <span className="text-[10px] bg-blue-500/30 text-blue-300 font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-blue-400/30">
            Painel Geral SaaS
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
            Paz do Senhor! Bem-vindo ao Gestor Eclésia.
          </h2>
          <p className="text-slate-300 text-sm max-w-2xl font-light">
            Gerenciando a <strong className="font-semibold text-white">{activeChurch.name}</strong>. Veja abaixo o resumo financeiro, membros ativos e atividades recentes.
          </p>
        </div>
      </div>

      {/* Trial Countdown Banner */}
      {activeChurch.isTrial && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in">
          <div className="flex gap-4 items-start">
            <div className="p-3 bg-amber-500 text-white rounded-xl">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] bg-amber-200 text-amber-800 font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-amber-300 font-bold">
                Modo de Testes (Trial)
              </span>
              <h3 className="text-sm font-bold text-amber-900">
                Sua igreja está em período de experimentação grátis!
              </h3>
              <p className="text-xs text-amber-700 leading-normal font-light">
                Aproveite o acesso completo a todos os módulos do Eclésia SaaS. Restam <strong className="font-extrabold">{trialDaysRemaining !== null ? trialDaysRemaining : 10} dias</strong> de teste gratuito (Expira em: {activeChurch.trialExpiresAt ? new Date(activeChurch.trialExpiresAt).toLocaleDateString('pt-BR') : '10 dias'}).
              </p>
            </div>
          </div>
          {onUpgradeClick && (
            <button
              onClick={onUpgradeClick}
              className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl text-xs transition-colors shadow-md shadow-amber-600/10 whitespace-nowrap self-start md:self-center cursor-pointer flex items-center gap-1.5"
            >
              <span>Adquirir Licença Integral</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Grid of Statistical Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Total Members */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between group">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Membros Locais</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl md:text-3xl font-extrabold text-slate-900">{totalMembros}</span>
              <span className="text-xs text-green-600 font-bold bg-green-50 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3" />
                {totalAtivos} ativos
              </span>
            </div>
            <span className="text-[11px] text-slate-400 block">Total na unidade atual</span>
          </div>
          <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-all">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Total Congregations */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between group">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Congregações</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl md:text-3xl font-extrabold text-slate-900">{allChurchesCount}</span>
              <span className="text-xs text-slate-500 font-medium bg-slate-100 px-1.5 py-0.5 rounded">
                {isSede ? '1 Sede + Filiais' : 'Unidade Ativa'}
              </span>
            </div>
            <span className="text-[11px] text-slate-400 block">Unidades integradas</span>
          </div>
          <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl group-hover:bg-indigo-600 group-hover:text-white transition-all">
            <Building className="w-6 h-6" />
          </div>
        </div>

        {/* Total Entradas (Revenue) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between group">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Entradas Acumuladas</span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl md:text-2xl font-extrabold text-green-700">{formatCurrency(totalEntradas)}</span>
            </div>
            <span className="text-[11px] text-slate-400 block flex items-center gap-1 text-green-600">
              <ArrowUpRight className="w-3.5 h-3.5" /> Dízimos e Ofertas
            </span>
          </div>
          <div className="p-4 bg-green-50 text-green-600 rounded-2xl group-hover:bg-green-600 group-hover:text-white transition-all">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Saldo Líquido (Net Balance) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between group">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Saldo Líquido</span>
            <div className="flex items-baseline gap-2">
              <span className={`text-xl md:text-2xl font-extrabold ${saldoFinal >= 0 ? 'text-blue-700' : 'text-red-700'}`}>
                {formatCurrency(saldoFinal)}
              </span>
            </div>
            <span className="text-[11px] text-slate-400 block flex items-center gap-1">
              {saldoFinal >= 0 ? (
                <span className="text-blue-600 font-medium">Caixa Positivo</span>
              ) : (
                <span className="text-red-600 font-medium">Déficit acumulado</span>
              )}
            </span>
          </div>
          <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-all">
            <Wallet className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Dashboard Grid: Charts + Side Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* SVG Revenues vs Expenses Chart Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-900">Fluxo de Caixa Mensal (2026)</h3>
              <p className="text-xs text-slate-500">Comparativo histórico de Receitas e Despesas locais</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-slate-700">
                <span className="w-3 h-3 rounded-md bg-blue-600 block"></span> Entradas
              </span>
              <span className="flex items-center gap-1.5 text-slate-700">
                <span className="w-3 h-3 rounded-md bg-rose-500 block"></span> Saídas
              </span>
            </div>
          </div>

          {/* SVG Canvas Area Chart */}
          <div className="relative h-64 w-full">
            <svg viewBox="0 0 600 240" className="w-full h-full" id="dashboard-svg-chart">
              {/* Horizontal gridlines */}
              <line x1="40" y1="30" x2="580" y2="30" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="40" y1="80" x2="580" y2="80" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="40" y1="130" x2="580" y2="130" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="40" y1="180" x2="580" y2="180" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="40" y1="210" x2="580" y2="210" stroke="#cbd5e1" strokeWidth="1.5" />

              {/* Monthly vertical blocks */}
              {monthsAbbr.map((m, idx) => {
                const xPos = 40 + idx * 90 + 45;
                const revHeight = (revenuesByMonth[idx] / maxVal) * 160;
                const expHeight = (expensesByMonth[idx] / maxVal) * 160;

                return (
                  <g key={idx} className="group/bar cursor-pointer">
                    {/* Revenue Bar */}
                    <rect 
                      x={xPos - 22} 
                      y={210 - revHeight} 
                      width="18" 
                      height={revHeight} 
                      fill={chartHoverIndex === idx ? '#1e40af' : '#3b82f6'} 
                      rx="4"
                      className="transition-all duration-300"
                      onMouseEnter={() => setChartHoverIndex(idx)}
                      onMouseLeave={() => setChartHoverIndex(null)}
                    />
                    
                    {/* Expense Bar */}
                    <rect 
                      x={xPos + 4} 
                      y={210 - expHeight} 
                      width="18" 
                      height={expHeight} 
                      fill={chartHoverIndex === idx ? '#be123c' : '#f43f5e'} 
                      rx="4"
                      className="transition-all duration-300"
                      onMouseEnter={() => setChartHoverIndex(idx)}
                      onMouseLeave={() => setChartHoverIndex(null)}
                    />

                    {/* Month Label */}
                    <text 
                      x={xPos} 
                      y="230" 
                      fill="#64748b" 
                      fontSize="11" 
                      fontWeight="bold" 
                      textAnchor="middle"
                    >
                      {m}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Dynamic Interactive Tooltip */}
            {chartHoverIndex !== null && (
              <div className="absolute top-2 left-1/2 transform -translate-x-1/2 bg-slate-900 text-slate-100 rounded-xl p-3 text-xs shadow-xl border border-slate-800 z-10 flex items-center gap-4">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wide font-bold">Mês de {monthsAbbr[chartHoverIndex]}</p>
                  <p className="text-white font-extrabold text-sm">{activeChurch.name}</p>
                </div>
                <div className="border-l border-slate-700 pl-4 space-y-0.5 font-mono">
                  <p className="text-green-400">Entradas: {formatCurrency(revenuesByMonth[chartHoverIndex])}</p>
                  <p className="text-red-400">Saídas: {formatCurrency(expensesByMonth[chartHoverIndex])}</p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
            <span>Balancete atualizado em tempo real com base no livro caixa local.</span>
            <span className="font-mono font-semibold text-slate-700">Competência: Junho/Julho 2026</span>
          </div>
        </div>

        {/* Active Church Information Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                <Building className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Dados da Congregação</h4>
                <p className="text-[11px] text-slate-500 uppercase font-mono tracking-wider">Unidade Selecionada</p>
              </div>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2.5 flex items-start gap-3">
                <MapPin className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-semibold text-slate-700 block">Endereço</span>
                  <span className="text-slate-500 leading-relaxed">{activeChurch.address}</span>
                </div>
              </div>
              <div className="py-2.5 flex items-start gap-3">
                <Clock className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-semibold text-slate-700 block">Telefone Comercial</span>
                  <span className="text-slate-500 font-mono">{activeChurch.phone}</span>
                </div>
              </div>
              <div className="py-2.5 flex items-start gap-3">
                <UserCheck className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-semibold text-slate-700 block">Pastor / Dirigente Titular</span>
                  <span className="text-slate-500 font-medium">{activeChurch.pastorName}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
            <div className="space-y-0.5">
              <span className="text-slate-400 text-[10px] uppercase tracking-wider block">Registros na Unidade</span>
              <span className="font-bold text-slate-800">{totalMembros} Membros Cadastrados</span>
            </div>
            <span className="text-[10px] bg-blue-100 text-blue-700 font-bold px-2 py-0.5 rounded-full uppercase">
              {activeChurch.type === 'matriz' ? 'Sede' : 'Congregação'}
            </span>
          </div>
        </div>
      </div>

      {/* Row 2: Recent Members, Events, Audit logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Col 1: Recent members list */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Novos Membros da Unidade</h4>
              <p className="text-[11px] text-slate-500">Últimos ingressos cadastrados</p>
            </div>
            <UserPlus className="w-4 h-4 text-slate-400" />
          </div>

          <div className="space-y-3">
            {localMembers.slice(-3).map(m => (
              <div key={m.id} className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-50 hover:bg-slate-50 transition-colors">
                <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-sm font-bold text-slate-600 flex-shrink-0">
                  {m.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <h5 className="text-xs font-bold text-slate-800 truncate">{m.name}</h5>
                  <p className="text-[10px] text-slate-500 font-mono uppercase">{m.role} • {m.gender === 'masculino' ? 'Varão' : 'Irmã'}</p>
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full">
                  Ativo
                </span>
              </div>
            ))}
            {localMembers.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-6">Nenhum membro registrado na unidade.</p>
            )}
          </div>
        </div>

        {/* Col 2: Calendar Summary */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Agenda Próximos Cultos</h4>
              <p className="text-[11px] text-slate-500">Calendário de reuniões locais</p>
            </div>
            <Calendar className="w-4 h-4 text-slate-400" />
          </div>

          <div className="space-y-3">
            {localEvents.slice(0, 3).map(e => (
              <div key={e.id} className="p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition-all flex items-start gap-3">
                <div className="px-2 py-1.5 bg-blue-50 text-blue-700 font-bold rounded-lg text-center text-[10px] leading-tight flex-shrink-0 min-w-[40px]">
                  <span>{new Date(e.date + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit' })}</span>
                  <span className="block uppercase text-[8px] font-semibold text-slate-500">
                    {new Date(e.date + 'T00:00:00').toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <h5 className="text-xs font-bold text-slate-800 truncate">{e.title}</h5>
                  <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" /> {e.startTime}h às {e.endTime}h
                  </p>
                </div>
              </div>
            ))}
            {localEvents.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-6">Sem eventos futuros agendados.</p>
            )}
          </div>
        </div>

        {/* Col 3: Audit Trails (Real-time logs) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Auditoria & Logs de Acesso</h4>
              <p className="text-[11px] text-slate-500">Histórico de ações de usuários</p>
            </div>
            <Clock className="w-4 h-4 text-slate-400" />
          </div>

          <div className="space-y-3">
            {localLogs.slice(-3).reverse().map(l => (
              <div key={l.id} className="p-2.5 rounded-xl border border-slate-50 hover:bg-slate-50 transition-colors flex items-start gap-2.5">
                <div className="p-1 bg-slate-100 text-slate-600 rounded mt-0.5">
                  <ShieldAlert className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h5 className="text-[11px] font-bold text-slate-800">{l.userName}</h5>
                    <span className="text-[9px] font-mono text-slate-400">
                      {new Date(l.date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[11px] text-blue-600 font-semibold">{l.action}</p>
                  <p className="text-[9px] text-slate-500 truncate mt-0.5">{l.details}</p>
                </div>
              </div>
            ))}
            {localLogs.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-6">Nenhum log de auditoria recente.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
