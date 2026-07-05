import React, { useState } from 'react';
import { 
  Home, 
  Users, 
  BookOpen, 
  DollarSign, 
  Box, 
  FileText, 
  Calendar, 
  Settings, 
  ChevronDown, 
  LogOut, 
  Church as ChurchIcon,
  Menu,
  X,
  ShieldCheck,
  Activity
} from 'lucide-react';
import { Church, User } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User;
  churches: Church[];
  activeChurchId: string;
  setActiveChurchId: (id: string) => void;
  onLogout: () => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  currentUser,
  churches,
  activeChurchId,
  setActiveChurchId,
  onLogout,
  isSidebarOpen,
  setIsSidebarOpen,
}: SidebarProps) {
  const [showChurchDropdown, setShowChurchDropdown] = useState(false);

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: Home, permKey: 'dashboard' },
    { id: 'membros', name: 'Secretaria', icon: Users, permKey: 'membros' },
    { id: 'ebd', name: 'Escola Dominical (EBD)', icon: BookOpen, permKey: 'ebd' },
    { id: 'financeiro', name: 'Financeiro Integrado', icon: DollarSign, permKey: 'financeiro' },
    { id: 'patrimonio', name: 'Estoque & Patrimônio', icon: Box, permKey: 'patrimonio' },
    { id: 'eclesiastico', name: 'Gestão Eclesiástica', icon: FileText, permKey: 'eclesiastico' },
    { id: 'agenda', name: 'Agenda & Comunicação', icon: Calendar, permKey: 'agenda' },
    { id: 'planos', name: 'Planos & Preços', icon: Activity, permKey: 'dashboard' },
    { id: 'configuracoes', name: 'Configurações', icon: Settings, permKey: 'configuracoes' },
  ];

  // Filter allowed menu items based on current user ACL permissions
  const filteredMenuItems = menuItems.filter(item => {
    const key = item.permKey as keyof typeof currentUser.permissions;
    return currentUser.permissions[key]?.view;
  });

  const activeChurch = churches.find(c => c.id === activeChurchId) || churches[0];

  // Users are restricted to churches they are authorized to manage (multi-church rule)
  const allowedChurches = churches.filter(c => 
    currentUser.role === 'admin' || currentUser.authorizedChurchIds.includes(c.id)
  );

  return (
    <>
      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 w-72 bg-slate-900 text-slate-100 flex flex-col transition-all duration-300 z-50 lg:static lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        id="app-sidebar"
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg text-white">
              <ChurchIcon className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-300 bg-clip-text text-transparent">
                Eclésia SaaS
              </h1>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                Gestão Igreja v2.0
              </span>
            </div>
          </div>
          <button 
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Multi-Church Select */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/40 relative">
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
            Unidade de Gestão
          </label>
          <button
            onClick={() => setShowChurchDropdown(!showChurchDropdown)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 rounded-lg text-left text-sm transition-colors group cursor-pointer"
            id="btn-church-dropdown"
          >
            <span className="truncate font-medium text-slate-200">
              {activeChurch.name}
            </span>
            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${showChurchDropdown ? 'rotate-180' : ''}`} />
          </button>

          {showChurchDropdown && (
            <div className="absolute left-4 right-4 mt-2 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden divide-y divide-slate-700/50">
              <div className="px-3 py-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-850">
                Igrejas Autorizadas
              </div>
              {allowedChurches.map(c => (
                <button
                  key={c.id}
                  onClick={() => {
                    setActiveChurchId(c.id);
                    setShowChurchDropdown(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-xs transition-colors flex items-center justify-between cursor-pointer ${
                    activeChurchId === c.id 
                      ? 'bg-blue-600/20 text-blue-400 font-semibold' 
                      : 'text-slate-300 hover:bg-slate-700/60 hover:text-white'
                  }`}
                >
                  <span className="truncate">{c.name}</span>
                  <span className="text-[9px] uppercase px-1.5 py-0.5 rounded font-mono bg-slate-900 border border-slate-700 text-slate-400 ml-2">
                    {c.type === 'matriz' ? 'Matriz' : 'Filial'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5 custom-scrollbar">
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest px-3 block mb-2">
            Módulos do Sistema
          </span>
          {filteredMenuItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 font-semibold'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                }`}
                id={`sidebar-tab-${item.id}`}
              >
                <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        {/* User Profile Summary */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3 px-2 py-1.5 rounded-xl bg-slate-900/60 border border-slate-800/80 mb-3">
            <img 
              src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} 
              alt={currentUser.name}
              className="w-9 h-9 rounded-full object-cover border border-slate-700"
            />
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-semibold text-slate-200 truncate">
                {currentUser.name}
              </h4>
              <p className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-blue-500 inline" />
                {currentUser.role === 'admin' ? 'Administrador' : currentUser.role === 'manager' ? 'Tesoureiro/Gerente' : 'Secretário'}
              </p>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-slate-800 hover:bg-red-650 hover:text-white rounded-xl text-slate-300 text-xs font-semibold transition-colors border border-slate-700/50 group cursor-pointer"
            id="btn-sidebar-logout"
          >
            <LogOut className="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-transform group-hover:translate-x-0.5" />
            <span>Sair da Sessão</span>
          </button>
        </div>
      </aside>
    </>
  );
}
