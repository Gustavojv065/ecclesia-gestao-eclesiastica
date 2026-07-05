import React from 'react';
import { 
  Menu, 
  User as UserIcon, 
  Clock, 
  Calendar, 
  Lock,
  ChevronRight,
  Database,
  ArrowRightLeft
} from 'lucide-react';
import { User, Church } from '../types';

interface HeaderProps {
  activeTab: string;
  currentUser: User;
  onProfileSwitch: (role: 'admin' | 'manager' | 'secretary') => void;
  activeChurchId: string;
  churches: Church[];
  setIsSidebarOpen: (open: boolean) => void;
  onTriggerBackup: () => void;
}

export default function Header({
  activeTab,
  currentUser,
  onProfileSwitch,
  activeChurchId,
  churches,
  setIsSidebarOpen,
  onTriggerBackup,
}: HeaderProps) {
  const activeChurch = churches.find(c => c.id === activeChurchId) || churches[0];

  const getTabTitle = (tab: string) => {
    switch (tab) {
      case 'dashboard': return 'Dashboard Geral';
      case 'membros': return 'Secretaria de Membros';
      case 'ebd': return 'Escola Bíblica Dominical';
      case 'financeiro': return 'Financeiro Integrado';
      case 'patrimonio': return 'Estoque e Patrimônio';
      case 'eclesiastico': return 'Gestão Eclesiástica';
      case 'agenda': return 'Agenda & Comunicação';
      case 'planos': return 'Planos & Preços';
      case 'configuracoes': return 'Configurações e ACL';
      default: return 'Painel Administrativo';
    }
  };

  // Human-friendly role translation
  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-rose-50 border-rose-200 text-rose-700';
      case 'manager': return 'bg-amber-50 border-amber-200 text-amber-700';
      default: return 'bg-emerald-50 border-emerald-200 text-emerald-700';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'Administrador Geral';
      case 'manager': return 'Tesoureiro (Manager)';
      default: return 'Secretária (Secretary)';
    }
  };

  // Standard formatted current date (PT-BR)
  const formattedDate = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm" id="app-header">
      {/* Left section: Hamburger & Breadcrumbs */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="p-2 -ml-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 lg:hidden cursor-pointer"
          aria-label="Open sidebar"
          id="btn-sidebar-open"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Dynamic Breadcrumbs */}
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-slate-400">Eclésia</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <span className="font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
            {activeChurch.name}
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <span className="font-bold text-slate-800">{getTabTitle(activeTab)}</span>
        </div>
      </div>

      {/* Right section: Simulated Switcher & Clock */}
      <div className="flex items-center gap-3 md:gap-5">
        
        {/* ACL Sandbox Simulator Banner */}
        <div className="hidden lg:flex items-center gap-2 border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50/60 rounded-xl px-3 py-1 text-[11px] text-blue-800 shadow-sm">
          <div className="flex items-center gap-1 font-semibold text-indigo-700 uppercase tracking-wide">
            <ArrowRightLeft className="w-3.5 h-3.5 animate-spin-slow" />
            <span>Simulador ACL:</span>
          </div>
          <span className="text-slate-500 font-medium">Trocar Nível:</span>
          <div className="flex gap-1">
            {(['admin', 'manager', 'secretary'] as const).map((r) => {
              const active = currentUser.role === r;
              return (
                <button
                  key={r}
                  onClick={() => onProfileSwitch(r)}
                  className={`px-2 py-0.5 rounded-md font-semibold text-[10px] uppercase transition-all cursor-pointer ${
                    active 
                      ? 'bg-blue-600 text-white shadow-sm font-bold scale-105' 
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                  title={`Trocar sessão para ${getRoleLabel(r)}`}
                >
                  {r === 'admin' ? 'Admin' : r === 'manager' ? 'Tesoureiro' : 'Secretária'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Backup download button */}
        <button
          onClick={onTriggerBackup}
          className="p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 border border-slate-200/80 bg-white transition-all cursor-pointer"
          title="Fazer Backup Rápido do Banco de Dados (JSON)"
          id="btn-quick-backup"
        >
          <Database className="w-4 h-4" />
        </button>

        {/* User Identity indicator */}
        <div className="flex items-center gap-3">
          {/* Active simulated role badge */}
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 border rounded-full hidden md:inline flex items-center gap-1 ${getRoleBadgeColor(currentUser.role)}`}>
            <Lock className="w-2.5 h-2.5 inline" />
            {getRoleLabel(currentUser.role)}
          </span>
          <img 
            src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} 
            alt={currentUser.name} 
            className="w-9 h-9 rounded-full border border-slate-200 object-cover hidden sm:block shadow-sm"
          />
        </div>
      </div>
    </header>
  );
}
