import React, { useState } from 'react';
import { 
  Settings, 
  Users, 
  ShieldAlert, 
  MapPin, 
  Clipboard, 
  UserPlus, 
  Plus, 
  Check, 
  X, 
  ShieldCheck, 
  Sliders, 
  Copy, 
  RefreshCw,
  Search
} from 'lucide-react';
import { User, Church, AuditLog, Member } from '../types';

interface ConfiguracoesViewProps {
  users: User[];
  churches: Church[];
  auditLogs: AuditLog[];
  currentUser: User;
  activeChurch: Church;
  onAddChurch: (church: Church) => void;
  onAddUser: (user: User) => void;
  onUpdateUser: (user: User) => void;
  onUpdateActiveChurch: (church: Church) => void;
  onLogAction: (action: string, details?: string) => void;
}

export default function ConfiguracoesView({
  users,
  churches,
  auditLogs,
  currentUser,
  activeChurch,
  onAddChurch,
  onAddUser,
  onUpdateUser,
  onUpdateActiveChurch,
  onLogAction
}: ConfiguracoesViewProps) {
  // Tabs: 'users' | 'churches' | 'logs' | 'profile'
  const [activeTab, setActiveTab] = useState<'users' | 'churches' | 'logs' | 'profile'>('users');

  // Search filter
  const [logSearch, setLogSearch] = useState('');

  // Modals state
  const [showChurchModal, setShowChurchModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedAclUser, setSelectedAclUser] = useState<User | null>(null);

  // Form State - Church
  const [churchName, setChurchName] = useState('');
  const [churchAddress, setChurchAddress] = useState('');
  const [churchCnpj, setChurchCnpj] = useState('');

  // Form State - User
  const [usrName, setUsrName] = useState('');
  const [usrEmail, setUsrEmail] = useState('');
  const [usrRole, setUsrRole] = useState<'admin' | 'gerente' | 'secretario'>('secretario');
  const [usrMainChurch, setUsrMainChurch] = useState(activeChurch.id);

  // Form State - Local Church Profile Settings
  const [profileName, setProfileName] = useState(activeChurch.name);
  const [profileAddress, setProfileAddress] = useState(activeChurch.address || '');

  // Handle saving new Congregation
  const handleSaveChurch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!churchName.trim() || !churchAddress.trim()) return;

    const newChurch: Church = {
      id: 'ch-' + Date.now(),
      name: churchName.trim(),
      type: 'congregacao',
      address: churchAddress.trim(),
      phone: '',
      pastorName: '',
      email: '',
      cnpj: churchCnpj.trim() || undefined
    };

    onAddChurch(newChurch);
    onLogAction('Cadastrou Congregação', `Criou nova filial/congregação: ${newChurch.name}`);
    setShowChurchModal(false);
    setChurchName('');
    setChurchAddress('');
    setChurchCnpj('');
  };

  // Handle saving new User
  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!usrName.trim() || !usrEmail.trim()) return;

    // Create preset permissions based on role
    const makePerm = (v: boolean, c: boolean, e: boolean, d: boolean, p: boolean, ex: boolean) => ({
      view: v, create: c, edit: e, delete: d, print: p, export: ex
    });

    const isAdm = usrRole === 'admin';
    const isMgr = usrRole === 'manager';

    const defaultPerms = {
      dashboard: makePerm(true, false, false, false, true, true),
      membros: makePerm(true, usrRole !== 'secretary', usrRole !== 'secretary', isAdm, true, isAdm),
      ebd: makePerm(true, true, true, isAdm, true, true),
      financeiro: makePerm(usrRole !== 'secretary', isAdm || isMgr, isAdm || isMgr, isAdm, true, isAdm),
      patrimonio: makePerm(true, usrRole !== 'secretary', usrRole !== 'secretary', isAdm, true, isAdm),
      eclesiastico: makePerm(true, true, true, isAdm, true, true),
      agenda: makePerm(true, true, true, isAdm, true, true),
      configuracoes: makePerm(isAdm, isAdm, isAdm, isAdm, isAdm, isAdm)
    };

    const newUser: User = {
      id: 'u-' + Date.now(),
      name: usrName.trim(),
      email: usrEmail.toLowerCase().trim(),
      role: usrRole,
      status: 'active',
      mainChurchId: usrMainChurch,
      authorizedChurchIds: [usrMainChurch],
      permissions: defaultPerms
    };

    onAddUser(newUser);
    onLogAction('Cadastrou Usuário', `Cadastrou usuário de acesso: ${newUser.name} [Perfil: ${newUser.role}]`);
    setShowUserModal(false);
    setUsrName('');
    setUsrEmail('');
  };

  // Bulk Permission Controls (Marcar Tudo / Desmarcar Tudo)
  const handleSetAllPermissions = (user: User, value: boolean) => {
    const makePermObj = (v: boolean) => ({
      view: v, create: v, edit: v, delete: v, print: v, export: v
    });
    const updated = {
      ...user,
      permissions: {
        dashboard: makePermObj(value),
        membros: makePermObj(value),
        ebd: makePermObj(value),
        financeiro: makePermObj(value),
        patrimonio: makePermObj(value),
        eclesiastico: makePermObj(value),
        agenda: makePermObj(value),
        configuracoes: makePermObj(value)
      }
    };
    setSelectedAclUser(updated);
  };

  // Preset cloning (Clonar perfil de permissões)
  const handleApplyPresetPermissions = (user: User, preset: 'pastor' | 'secretario_local' | 'tesoureiro') => {
    const makePermObj = (v: boolean, c: boolean, e: boolean, d: boolean, p: boolean, ex: boolean) => ({
      view: v, create: c, edit: e, delete: d, print: p, export: ex
    });

    let perms = { ...user.permissions };

    if (preset === 'pastor') {
      const allTrue = makePermObj(true, true, true, true, true, true);
      perms = {
        dashboard: allTrue,
        membros: allTrue,
        ebd: allTrue,
        financeiro: allTrue,
        patrimonio: allTrue,
        eclesiastico: allTrue,
        agenda: allTrue,
        configuracoes: allTrue
      };
    } else if (preset === 'secretario_local') {
      perms = {
        dashboard: makePermObj(true, false, false, false, true, true),
        membros: makePermObj(true, true, true, false, true, true),
        ebd: makePermObj(true, true, true, false, true, true),
        financeiro: makePermObj(false, false, false, false, false, false),
        patrimonio: makePermObj(true, true, false, false, true, false),
        eclesiastico: makePermObj(true, true, true, false, true, true),
        agenda: makePermObj(true, true, true, false, true, true),
        configuracoes: makePermObj(false, false, false, false, false, false)
      };
    } else if (preset === 'tesoureiro') {
      perms = {
        dashboard: makePermObj(true, false, false, false, true, true),
        membros: makePermObj(true, false, false, false, true, false),
        ebd: makePermObj(true, false, false, false, true, false),
        financeiro: makePermObj(true, true, true, true, true, true),
        patrimonio: makePermObj(true, true, true, false, true, true),
        eclesiastico: makePermObj(true, false, false, false, true, false),
        agenda: makePermObj(true, true, false, false, true, false),
        configuracoes: makePermObj(false, false, false, false, false, false)
      };
    }

    setSelectedAclUser({ ...user, permissions: perms });
  };

  // Toggle specific cell checkbox inside the ACL Matrix drawer
  const handleToggleAclCell = (module: string, claim: string) => {
    if (!selectedAclUser) return;
    const currentModule = (selectedAclUser.permissions as any)[module];
    const updatedModule = { ...currentModule, [claim]: !currentModule[claim] };
    const updatedPermissions = { ...selectedAclUser.permissions, [module]: updatedModule };

    setSelectedAclUser({
      ...selectedAclUser,
      permissions: updatedPermissions
    });
  };

  // Save changes from ACL drawer
  const handleSaveAcl = () => {
    if (!selectedAclUser) return;
    onUpdateUser(selectedAclUser);
    onLogAction('Alterou Permissões', `Alterou permissões granulares de acesso para ${selectedAclUser.name}`);
    setSelectedAclUser(null);
    alert('Permissões e acessos atualizados com sucesso!');
  };

  // Save Local church settings changes
  const handleSaveLocalSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) return;

    const updatedChurch = {
      ...activeChurch,
      name: profileName.trim(),
      address: profileAddress.trim()
    };

    onUpdateActiveChurch(updatedChurch);
    onLogAction('Alterou Configuração Templo', `Atualizou denominação ou dados do templo: ${updatedChurch.name}`);
    alert('Dados da igreja salvos com sucesso!');
  };

  // Search filter logs
  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch = log.action.toLowerCase().includes(logSearch.toLowerCase()) ||
                          log.userName.toLowerCase().includes(logSearch.toLowerCase()) ||
                          (log.details && log.details.toLowerCase().includes(logSearch.toLowerCase()));
    return matchesSearch;
  });

  return (
    <div className="space-y-6" id="configuracoes-view">
      
      {/* Sub tabs navigation */}
      <div className="bg-white p-4 border border-slate-200 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1 border border-slate-100 p-1 bg-slate-50 rounded-xl self-start">
          <button
            onClick={() => setActiveTab('users')}
            className={`text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-all ${
              activeTab === 'users' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
            }`}
          >
            Gestão de Usuários
          </button>
          <button
            onClick={() => setActiveTab('churches')}
            className={`text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-all ${
              activeTab === 'churches' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
            }`}
          >
            Congregações e Filiais
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-all ${
              activeTab === 'profile' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
            }`}
          >
            Configurações da Igreja
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-all ${
              activeTab === 'logs' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
            }`}
          >
            Auditoria e Logs de Acesso
          </button>
        </div>

        {/* Action triggers depending on tabs */}
        {activeTab === 'users' && currentUser.role === 'admin' && (
          <button
            onClick={() => setShowUserModal(true)}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/10 flex items-center gap-1.5 cursor-pointer"
            id="btn-add-user"
          >
            <UserPlus className="w-4 h-4" /> Novo Operador
          </button>
        )}

        {activeTab === 'churches' && currentUser.role === 'admin' && (
          <button
            onClick={() => setShowChurchModal(true)}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
            id="btn-add-branch"
          >
            <Plus className="w-4 h-4" /> Nova Congregação
          </button>
        )}
      </div>

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main User Directory List (2 Columns) */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900">Operadores e Secretários do Sistema</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {users.map(u => {
                const isCurrent = u.id === currentUser.id;
                return (
                  <div key={u.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-shadow">
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          u.role === 'admin' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                          u.role === 'manager' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
                          'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {u.role === 'admin' ? 'Gestor Geral' : u.role === 'manager' ? 'Tesoureiro' : 'Secretário Local'}
                        </span>

                        <span className="text-[10px] text-green-700 font-bold uppercase flex items-center gap-1">
                          ● Ativo
                        </span>
                      </div>

                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{u.name} {isCurrent && '(Você)'}</h4>
                        <p className="text-xs text-slate-500 font-mono mt-0.5">{u.email}</p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-50 flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-medium">Unidade Sede</span>
                      {currentUser.role === 'admin' && (
                        <button
                          onClick={() => setSelectedAclUser(u)}
                          className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Sliders className="w-3.5 h-3.5" /> Controle de Acesso
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ACL explanation cards sidebar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 h-fit text-xs text-slate-600 leading-relaxed">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Níveis de Permissões Granulares</h4>
              <p className="text-[11px] text-slate-400">Visão geral do controle de políticas internas (ACL)</p>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                <span className="font-bold text-slate-800">1. Administrador Geral</span>
                <p className="text-[11px]">Possui privilégios irrestritos de exclusão de registros, fechamento financeiro, criação de novos operadores e alteração de matrizes.</p>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                <span className="font-bold text-slate-800">2. Tesoureiro Local</span>
                <p className="text-[11px]">Foco estrito no módulo financeiro (entradas, saídas, emissão de recibos) e inventário de patrimônio.</p>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                <span className="font-bold text-slate-800">3. Secretário(a) Local</span>
                <p className="text-[11px]">Visualização e inclusão cadastral de membros e visitantes, lançamento de EBD, agenda de cultos e ofícios de recomendação.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Congregações Tab */}
      {activeTab === 'churches' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {churches.map(ch => (
              <div key={ch.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{ch.name}</h4>
                      <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400">
                        {ch.type === 'matriz' ? 'Sede Matriz' : 'Congregação / Filial'}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] bg-green-50 text-green-700 font-bold px-2 py-0.5 rounded-full uppercase">
                    Vigente
                  </span>
                </div>

                <div className="text-xs text-slate-500 font-sans space-y-1 border-t border-slate-100 pt-3.5">
                  <p><strong>Endereço:</strong> {ch.address}</p>
                  {ch.cnpj && <p className="font-mono text-[10px]"><strong>CNPJ:</strong> {ch.cnpj}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Configurações da Igreja Profile Tab */}
      {activeTab === 'profile' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm max-w-2xl">
          <div className="border-b border-slate-100 pb-4 mb-6">
            <h3 className="text-sm font-extrabold text-slate-950">Dados Denominacionais do Templo Local</h3>
            <p className="text-xs text-slate-400">Estes dados serão automaticamente sincronizados nos cabeçalhos de relatórios, recibos e certificados.</p>
          </div>

          <form onSubmit={handleSaveLocalSettings} className="space-y-5 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-slate-600">Razão Social / Nome de Exibição *</label>
              <input
                type="text"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-4 py-2.5 outline-none font-semibold text-slate-800"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600">Endereço Completo de Funcionamento *</label>
              <input
                type="text"
                required
                value={profileAddress}
                onChange={(e) => setProfileAddress(e.target.value)}
                className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-4 py-2.5 outline-none text-slate-700"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md shadow-blue-600/10 cursor-pointer"
              >
                Salvar Configurações
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Auditoria Logs Tab */}
      {activeTab === 'logs' && (
        <div className="space-y-4">
          
          {/* Search bar */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Filtrar logs por ação, usuário..."
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                className="text-xs bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 outline-none w-72 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Logs table */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase">
                  <th className="py-3 px-6">Timestamp</th>
                  <th className="py-3 px-4">Operador</th>
                  <th className="py-3 px-4">Ação Realizada</th>
                  <th className="py-3 px-6">Detalhes Adicionais</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50/60 font-mono">
                    <td className="py-3.5 px-6 text-slate-400 text-[10px]">
                      {new Date(log.date).toLocaleString('pt-BR')}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-700">
                      {log.userName}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded font-sans font-semibold text-[10px]">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-slate-500 font-sans text-[11px] max-w-[400px] truncate">
                      {log.details || '-'}
                    </td>
                  </tr>
                ))}
                {filteredLogs.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-slate-400">Nenhum log de auditoria localizado com estes filtros de busca.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Granting drawer / Matrix Modal */}
      {selectedAclUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full border border-slate-200 flex flex-col h-[600px]">
            
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-2xl">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Matriz de Permissões Granulares (ACL)</h4>
                <p className="text-[11px] text-slate-500">Configuração individual para o operador: <strong className="text-slate-800">{selectedAclUser.name}</strong></p>
              </div>
              <button onClick={() => setSelectedAclUser(null)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Matrix Body with quick action buttons */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
              
              {/* Preset Cloning Belt */}
              <div className="bg-blue-50/50 p-4 border border-blue-100 rounded-xl space-y-3">
                <p className="font-bold text-blue-900 flex items-center gap-1.5 uppercase font-sans text-[11px]">
                  <Copy className="w-4 h-4 text-blue-600" /> Clonar Permissões de Perfil Padrão
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleApplyPresetPermissions(selectedAclUser, 'pastor')}
                    className="px-3 py-1.5 bg-white border border-blue-200 hover:border-blue-300 rounded-lg text-blue-700 font-bold cursor-pointer"
                  >
                    Clonar Perfil Pastor
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyPresetPermissions(selectedAclUser, 'secretario_local')}
                    className="px-3 py-1.5 bg-white border border-blue-200 hover:border-blue-300 rounded-lg text-blue-700 font-bold cursor-pointer"
                  >
                    Clonar Perfil Secretária
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyPresetPermissions(selectedAclUser, 'tesoureiro')}
                    className="px-3 py-1.5 bg-white border border-blue-200 hover:border-blue-300 rounded-lg text-blue-700 font-bold cursor-pointer"
                  >
                    Clonar Perfil Tesoureiro
                  </button>
                </div>
              </div>

              {/* Bulk select / deselect */}
              <div className="flex justify-end gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => handleSetAllPermissions(selectedAclUser, true)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                >
                  Marcar Tudo
                </button>
                <button
                  type="button"
                  onClick={() => handleSetAllPermissions(selectedAclUser, false)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                >
                  Desmarcar Tudo
                </button>
              </div>

              {/* Grid matrix table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 font-bold text-slate-500 uppercase text-[10px]">
                      <th className="py-2.5 px-4">Módulo</th>
                      <th className="py-2.5 px-4 text-center">Visualizar</th>
                      <th className="py-2.5 px-4 text-center">Criar</th>
                      <th className="py-2.5 px-4 text-center">Editar</th>
                      <th className="py-2.5 px-4 text-center">Excluir</th>
                      <th className="py-2.5 px-4 text-center">Exportar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {/* Membros row */}
                    <tr className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-bold text-slate-700">Membros & Visitantes</td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.membros.view} onChange={() => handleToggleAclCell('membros', 'view')} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.membros.create} onChange={() => handleToggleAclCell('membros', 'create')} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.membros.edit} onChange={() => handleToggleAclCell('membros', 'edit')} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.membros.delete} onChange={() => handleToggleAclCell('membros', 'delete')} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.membros.export} onChange={() => handleToggleAclCell('membros', 'export')} />
                      </td>
                    </tr>

                    {/* Financeiro row */}
                    <tr className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-bold text-slate-700">Financeiro Integrado</td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.financeiro.view} onChange={() => handleToggleAclCell('financeiro', 'view')} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.financeiro.create} onChange={() => handleToggleAclCell('financeiro', 'create')} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.financeiro.edit} onChange={() => handleToggleAclCell('financeiro', 'edit')} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.financeiro.delete} onChange={() => handleToggleAclCell('financeiro', 'delete')} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.financeiro.export} onChange={() => handleToggleAclCell('financeiro', 'export')} />
                      </td>
                    </tr>

                    {/* EBD row */}
                    <tr className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-bold text-slate-700">Escola Dominical (EBD)</td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.ebd.view} onChange={() => handleToggleAclCell('ebd', 'view')} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.ebd.create} onChange={() => handleToggleAclCell('ebd', 'create')} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.ebd.edit} onChange={() => handleToggleAclCell('ebd', 'edit')} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.ebd.delete} onChange={() => handleToggleAclCell('ebd', 'delete')} />
                      </td>
                      <td className="py-3 px-4 text-center text-slate-300">-</td>
                    </tr>

                    {/* Patrimonio row */}
                    <tr className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-bold text-slate-700">Patrimônio e Bens</td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.patrimonio.view} onChange={() => handleToggleAclCell('patrimonio', 'view')} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.patrimonio.create} onChange={() => handleToggleAclCell('patrimonio', 'create')} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.patrimonio.edit} onChange={() => handleToggleAclCell('patrimonio', 'edit')} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.patrimonio.delete} onChange={() => handleToggleAclCell('patrimonio', 'delete')} />
                      </td>
                      <td className="py-3 px-4 text-center text-slate-300">-</td>
                    </tr>

                    {/* Agenda row */}
                    <tr className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-bold text-slate-700">Agenda & Escalas</td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.agenda.view} onChange={() => handleToggleAclCell('agenda', 'view')} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.agenda.create} onChange={() => handleToggleAclCell('agenda', 'create')} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.agenda.edit} onChange={() => handleToggleAclCell('agenda', 'edit')} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input type="checkbox" checked={selectedAclUser.permissions.agenda.delete} onChange={() => handleToggleAclCell('agenda', 'delete')} />
                      </td>
                      <td className="py-3 px-4 text-center text-slate-300">-</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Drawer Footer actions */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3 rounded-b-2xl">
              <button
                type="button"
                onClick={() => setSelectedAclUser(null)}
                className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveAcl}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center gap-1 cursor-pointer"
              >
                Gravar Configuração
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal - Cadastrar Congregação */}
      {showChurchModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-2xl">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Nova Congregação / Filial</h4>
                <p className="text-[11px] text-slate-500">Adicionar um novo templo de congregação.</p>
              </div>
              <button onClick={() => setShowChurchModal(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveChurch} className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Nome da Congregação / Sub-Sede *</label>
                <input
                  type="text"
                  required
                  value={churchName}
                  onChange={(e) => setChurchName(e.target.value)}
                  placeholder="Ex: Assembléia de Deus - Cong. Morada do Sol"
                  className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600">Endereço de Localização *</label>
                <input
                  type="text"
                  required
                  value={churchAddress}
                  onChange={(e) => setChurchAddress(e.target.value)}
                  placeholder="Rua, Número, Bairro, Cidade"
                  className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600">Nº de CNPJ da Unidade (Se houver)</label>
                <input
                  type="text"
                  value={churchCnpj}
                  onChange={(e) => setChurchCnpj(e.target.value)}
                  placeholder="Ex: 12.345.678/0001-90"
                  className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-mono"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowChurchModal(false)}
                  className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Confirmar Cadastro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal - Cadastrar Operador Usuário */}
      {showUserModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-2xl">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Novo Operador / Acesso</h4>
                <p className="text-[11px] text-slate-500">Cadastrar um novo usuário com login no sistema.</p>
              </div>
              <button onClick={() => setShowUserModal(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Nome Completo *</label>
                <input
                  type="text"
                  required
                  value={usrName}
                  onChange={(e) => setUsrName(e.target.value)}
                  placeholder="Nome de exibição"
                  className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600">E-mail para Login *</label>
                <input
                  type="email"
                  required
                  value={usrEmail}
                  onChange={(e) => setUsrEmail(e.target.value)}
                  placeholder="email@dominio.com"
                  className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Perfil de Operação *</label>
                  <select
                    value={usrRole}
                    onChange={(e) => setUsrRole(e.target.value as any)}
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700 cursor-pointer"
                  >
                    <option value="admin">Administrador Sede</option>
                    <option value="gerente">Tesoureiro Financeiro</option>
                    <option value="secretario">Secretário Local</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Congregação Sede *</label>
                  <select
                    value={usrMainChurch}
                    onChange={(e) => setUsrMainChurch(e.target.value)}
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700 cursor-pointer"
                  >
                    {churches.map(ch => (
                      <option key={ch.id} value={ch.id}>{ch.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Confirmar Operador
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
