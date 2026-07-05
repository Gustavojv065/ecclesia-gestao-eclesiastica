import React, { useState } from 'react';
import { 
  Search, 
  UserPlus, 
  Filter, 
  Trash2, 
  Edit3, 
  Eye, 
  Printer, 
  Download, 
  FileSpreadsheet, 
  Calendar,
  X,
  Sparkles,
  Heart,
  Plus,
  BookOpen,
  Mail,
  Phone,
  MapPin,
  FileCheck
} from 'lucide-react';
import { Member, Visitor, User, Church } from '../types';

interface MembrosViewProps {
  members: Member[];
  visitors: Visitor[];
  currentUser: User;
  activeChurch: Church;
  onAddMember: (m: Member) => void;
  onUpdateMember: (m: Member) => void;
  onDeleteMember: (id: string) => void;
  onAddVisitor: (v: Visitor) => void;
  onUpdateVisitor: (v: Visitor) => void;
  onDeleteVisitor: (id: string) => void;
  onLogAction: (action: string, details?: string) => void;
}

export default function MembrosView({
  members,
  visitors,
  currentUser,
  activeChurch,
  onAddMember,
  onUpdateMember,
  onDeleteMember,
  onAddVisitor,
  onUpdateVisitor,
  onDeleteVisitor,
  onLogAction,
}: MembrosViewProps) {
  // Tabs: 'membros' | 'visitantes'
  const [activeSubTab, setActiveSubTab] = useState<'membros' | 'visitantes'>('membros');
  
  // Search and Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');

  // Modals state
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [selectedMemberFile, setSelectedMemberFile] = useState<Member | null>(null);

  const [showVisitorModal, setShowVisitorModal] = useState(false);
  const [editingVisitor, setEditingVisitor] = useState<Visitor | null>(null);

  // Form State - Member
  const [memberName, setMemberName] = useState('');
  const [memberStatus, setMemberStatus] = useState<'ativo' | 'inativo' | 'afastado' | 'transferido'>('ativo');
  const [memberBirthDate, setMemberBirthDate] = useState('1990-01-01');
  const [memberBaptismDate, setMemberBaptismDate] = useState('');
  const [memberConsecrationDate, setMemberConsecrationDate] = useState('');
  const [memberRole, setMemberRole] = useState<'membro' | 'pastor' | 'presbítero' | 'diácono' | 'auxiliar' | 'cooperador' | 'visitante_regular'>('membro');
  const [memberDoc, setMemberDoc] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberPhone, setMemberPhone] = useState('');
  const [memberAddress, setMemberAddress] = useState('');
  const [memberMaritalStatus, setMemberMaritalStatus] = useState<'solteiro' | 'casado' | 'divorciado' | 'viúvo'>('solteiro');
  const [memberGender, setMemberGender] = useState<'masculino' | 'feminino'>('masculino');
  const [memberNotes, setMemberNotes] = useState('');
  const [memberDiscipulado, setMemberDiscipulado] = useState(false);
  const [memberFather, setMemberFather] = useState('');
  const [memberMother, setMemberMother] = useState('');
  const [memberPhotoUrl, setMemberPhotoUrl] = useState('');
  const [histText, setHistText] = useState('');
  const [ministerialHistory, setMinisterialHistory] = useState<string[]>([]);

  // Form State - Visitor
  const [vName, setVName] = useState('');
  const [vPhone, setVPhone] = useState('');
  const [vEmail, setVEmail] = useState('');
  const [vDate, setVDate] = useState(new Date().toISOString().split('T')[0]);
  const [vInvitedBy, setVInvitedBy] = useState('');
  const [vNotes, setVNotes] = useState('');
  const [vStatus, setVStatus] = useState<'pendente' | 'integrado' | 'afastado'>('pendente');

  // ACL Controls
  const pMembros = currentUser.permissions.membros;

  // Filter local members & visitors
  const localMembers = members.filter(m => m.churchId === activeChurch.id);
  const localVisitors = visitors.filter(v => v.churchId === activeChurch.id);

  // Search filter implementation
  const filteredMembers = localMembers.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          m.document.includes(searchQuery) ||
                          m.phone.includes(searchQuery) ||
                          m.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter ? m.status === statusFilter : true;
    const matchesRole = roleFilter ? m.role === roleFilter : true;
    const matchesGender = genderFilter ? m.gender === genderFilter : true;

    return matchesSearch && matchesStatus && matchesRole && matchesGender;
  });

  const filteredVisitors = localVisitors.filter(v => {
    const matchesSearch = v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          v.phone.includes(searchQuery) ||
                          v.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter ? v.status === statusFilter : true;

    return matchesSearch && matchesStatus;
  });

  // Calculate upcoming birthdays (this month)
  const currentMonthIdx = new Date().getMonth(); // 0-11
  const birthdayMembers = localMembers.filter(m => {
    if (!m.birthDate) return false;
    const birthMonth = new Date(m.birthDate + 'T00:00:00').getMonth();
    return birthMonth === currentMonthIdx;
  });

  // Handle open Member Form Modal
  const handleOpenMemberModal = (m: Member | null = null) => {
    if (!pMembros.create && !m) return;
    if (!pMembros.edit && m) return;

    if (m) {
      setEditingMember(m);
      setMemberName(m.name);
      setMemberStatus(m.status);
      setMemberBirthDate(m.birthDate);
      setMemberBaptismDate(m.baptismDate || '');
      setMemberConsecrationDate(m.consecrationDate || '');
      setMemberRole(m.role);
      setMemberDoc(m.document);
      setMemberEmail(m.email);
      setMemberPhone(m.phone);
      setMemberAddress(m.address);
      setMemberMaritalStatus(m.maritalStatus);
      setMemberGender(m.gender);
      setMemberNotes(m.notes || '');
      setMemberDiscipulado(m.discipuladoCompleted);
      setMemberFather(m.fatherName || '');
      setMemberMother(m.motherName || '');
      setMemberPhotoUrl(m.photo || '');
      setMinisterialHistory(m.ministerialHistory || []);
    } else {
      setEditingMember(null);
      setMemberName('');
      setMemberStatus('ativo');
      setMemberBirthDate('1990-01-01');
      setMemberBaptismDate('');
      setMemberConsecrationDate('');
      setMemberRole('membro');
      setMemberDoc('');
      setMemberEmail('');
      setMemberPhone('');
      setMemberAddress('');
      setMemberMaritalStatus('solteiro');
      setMemberGender('masculino');
      setMemberNotes('');
      setMemberDiscipulado(false);
      setMemberFather('');
      setMemberMother('');
      setMemberPhotoUrl('');
      setMinisterialHistory([]);
    }
    setShowMemberModal(true);
  };

  // Add line to ministerial history
  const addHistoryLine = () => {
    if (histText.trim()) {
      setMinisterialHistory([...ministerialHistory, histText.trim()]);
      setHistText('');
    }
  };

  // Save Member
  const handleSaveMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim() || !memberDoc.trim()) return;

    const memberData: Member = {
      id: editingMember ? editingMember.id : 'm-' + Date.now(),
      churchId: activeChurch.id,
      name: memberName.trim(),
      status: memberStatus,
      birthDate: memberBirthDate,
      baptismDate: memberBaptismDate || undefined,
      consecrationDate: memberConsecrationDate || undefined,
      role: memberRole,
      document: memberDoc.trim(),
      email: memberEmail.trim(),
      phone: memberPhone.trim(),
      address: memberAddress.trim(),
      maritalStatus: memberMaritalStatus,
      gender: memberGender,
      notes: memberNotes.trim() || undefined,
      discipuladoCompleted: memberDiscipulado,
      fatherName: memberFather.trim() || undefined,
      motherName: memberMother.trim() || undefined,
      photo: memberPhotoUrl.trim() || undefined,
      ministerialHistory: ministerialHistory
    };

    if (editingMember) {
      onUpdateMember(memberData);
      onLogAction('Editou Membro', `Alterou registro do membro ${memberData.name}`);
    } else {
      onAddMember(memberData);
      onLogAction('Cadastrou Membro', `Registrou novo membro ${memberData.name} no sistema`);
    }

    setShowMemberModal(false);
  };

  // Open Visitor Modal
  const handleOpenVisitorModal = (v: Visitor | null = null) => {
    if (!pMembros.create && !v) return;
    if (!pMembros.edit && v) return;

    if (v) {
      setEditingVisitor(v);
      setVName(v.name);
      setVPhone(v.phone);
      setVEmail(v.email);
      setVDate(v.visitDate);
      setVInvitedBy(v.invitedBy || '');
      setVNotes(v.notes || '');
      setVStatus(v.status);
    } else {
      setEditingVisitor(null);
      setVName('');
      setVPhone('');
      setVEmail('');
      setVDate(new Date().toISOString().split('T')[0]);
      setVInvitedBy('');
      setVNotes('');
      setVStatus('pendente');
    }
    setShowVisitorModal(true);
  };

  // Save Visitor
  const handleSaveVisitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vName.trim()) return;

    const visitorData: Visitor = {
      id: editingVisitor ? editingVisitor.id : 'v-' + Date.now(),
      churchId: activeChurch.id,
      name: vName.trim(),
      phone: vPhone.trim(),
      email: vEmail.trim(),
      visitDate: vDate,
      invitedBy: vInvitedBy.trim() || undefined,
      notes: vNotes.trim() || undefined,
      status: vStatus
    };

    if (editingVisitor) {
      onUpdateVisitor(visitorData);
      onLogAction('Editou Visitante', `Editou registro do visitante ${visitorData.name}`);
    } else {
      onAddVisitor(visitorData);
      onLogAction('Cadastrou Visitante', `Registrou visitante ${visitorData.name}`);
    }

    setShowVisitorModal(false);
  };

  // Export to CSV helper
  const exportToCSV = () => {
    if (!pMembros.export) return;
    const rows = activeSubTab === 'membros' 
      ? filteredMembers.map(m => [m.id, m.name, m.role, m.status, m.phone, m.email, m.document])
      : filteredVisitors.map(v => [v.id, v.name, v.visitDate, v.status, v.phone, v.email]);

    const header = activeSubTab === 'membros'
      ? ['ID', 'Nome', 'Cargo/Função', 'Status', 'Telefone', 'Email', 'Documento']
      : ['ID', 'Nome', 'Data Visita', 'Status', 'Telefone', 'Email'];

    const csvContent = "data:text/csv;charset=utf-8," 
      + [header.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `export_${activeSubTab}_${activeChurch.id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    onLogAction('Exportou Dados', `Exportou planilha de ${activeSubTab} da unidade ${activeChurch.name}`);
  };

  // Print Screen Helper
  const triggerPrint = () => {
    if (!pMembros.print) return;
    window.print();
    onLogAction('Imprimiu Relatório', `Imprimiu relatório ou lista de ${activeSubTab}`);
  };

  return (
    <div className="space-y-6" id="membros-view">
      
      {/* Header Panel with Sub-Tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 border border-slate-200 rounded-2xl shadow-sm">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Secretaria de Membros e Visitantes</h2>
          <p className="text-xs text-slate-500">Cadastro de crentes, oficiais da igreja, fichas ministeriais e novos contatos.</p>
        </div>

        {/* Action Toggles */}
        <div className="flex items-center gap-2 border border-slate-200/80 p-1 bg-slate-50 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => { setActiveSubTab('membros'); setSearchQuery(''); }}
            className={`flex-1 sm:flex-none text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-colors ${
              activeSubTab === 'membros' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
            id="subtab-membros"
          >
            Membros ({localMembers.length})
          </button>
          <button
            onClick={() => { setActiveSubTab('visitantes'); setSearchQuery(''); }}
            className={`flex-1 sm:flex-none text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-colors ${
              activeSubTab === 'visitantes' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
            id="subtab-visitantes"
          >
            Visitantes ({localVisitors.length})
          </button>
        </div>
      </div>

      {/* Row of quick statistics for birthdays of the month */}
      {activeSubTab === 'membros' && birthdayMembers.length > 0 && (
        <div className="bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl p-4 text-white shadow-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/20 rounded-xl text-white">
              <Heart className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold">Aniversariantes do Mês ({birthdayMembers.length})</h4>
              <p className="text-xs text-pink-100 font-light">
                Comemore e envie mensagens de parabéns para os irmãos que celebram este mês: {birthdayMembers.map(m => m.name.split(' ')[0]).join(', ')}.
              </p>
            </div>
          </div>
          <span className="text-[10px] uppercase font-mono bg-white/25 border border-white/20 rounded-full px-3 py-1 font-bold hidden sm:inline-block">
            Junho/Julho Especial
          </span>
        </div>
      )}

      {/* Search & Tool belt */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch">
        
        {/* Search Input and status toggles */}
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder={`Buscar por nome, e-mail, telefone${activeSubTab === 'membros' ? ' ou CPF' : ''}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs bg-white border border-slate-200 hover:border-slate-300 focus:border-blue-500 rounded-xl pl-9 pr-4 py-2.5 outline-none transition-all shadow-sm"
              id="membros-search-input"
            />
          </div>

          {/* Member specific filters */}
          {activeSubTab === 'membros' && (
            <>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2.5 outline-none font-semibold text-slate-700 hover:border-slate-300"
              >
                <option value="">Status (Todos)</option>
                <option value="ativo">Ativos</option>
                <option value="inativo">Inativos</option>
                <option value="afastado">Afastados</option>
                <option value="transferido">Transferidos</option>
              </select>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2.5 outline-none font-semibold text-slate-700 hover:border-slate-300"
              >
                <option value="">Cargo (Todos)</option>
                <option value="membro">Membro comum</option>
                <option value="pastor">Pastor</option>
                <option value="presbítero">Presbítero</option>
                <option value="diácono">Diácono</option>
                <option value="cooperador">Cooperador</option>
              </select>

              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2.5 outline-none font-semibold text-slate-700 hover:border-slate-300"
              >
                <option value="">Gênero</option>
                <option value="masculino">Varões (Masc)</option>
                <option value="feminino">Irmãs (Fem)</option>
              </select>
            </>
          )}

          {activeSubTab === 'visitantes' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2.5 outline-none font-semibold text-slate-700"
            >
              <option value="">Acompanhamento</option>
              <option value="pendente">Pendente</option>
              <option value="integrado">Membro integrado</option>
              <option value="afastado">Afastou-se</option>
            </select>
          )}
        </div>

        {/* Buttons: Add Member, Print, Export */}
        <div className="flex items-center gap-2">
          {pMembros.print && (
            <button
              onClick={triggerPrint}
              className="p-2.5 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 cursor-pointer"
              title="Imprimir listagem ativa"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Imprimir</span>
            </button>
          )}

          {pMembros.export && (
            <button
              onClick={exportToCSV}
              className="p-2.5 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 cursor-pointer"
              title="Exportar planilha CSV"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span className="hidden sm:inline">Exportar</span>
            </button>
          )}

          {pMembros.create && (
            <button
              onClick={() => activeSubTab === 'membros' ? handleOpenMemberModal() : handleOpenVisitorModal()}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/10 flex items-center gap-2 cursor-pointer transition-colors"
              id="btn-add-membro-or-visitor"
            >
              <UserPlus className="w-4 h-4" />
              <span>{activeSubTab === 'membros' ? 'Adicionar Membro' : 'Novo Visitante'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Database Table Container */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {activeSubTab === 'membros' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" id="table-membros">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Identidade / Nome</th>
                  <th className="py-3.5 px-4">Cargo / Função</th>
                  <th className="py-3.5 px-4">Telefone / E-mail</th>
                  <th className="py-3.5 px-4">Batismo águas</th>
                  <th className="py-3.5 px-4 text-center">Discipulado</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredMembers.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-6 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs flex-shrink-0">
                        {m.name.charAt(0)}
                      </div>
                      <div>
                        <span onClick={() => setSelectedMemberFile(m)} className="font-extrabold text-slate-950 hover:text-blue-600 cursor-pointer block">
                          {m.name}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono block">DOC: {m.document}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-700 capitalize">
                      {m.role}
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-mono text-slate-600 block">{m.phone}</span>
                      <span className="text-[10px] text-slate-400 block truncate max-w-[180px]">{m.email}</span>
                    </td>
                    <td className="py-4 px-4 font-mono text-slate-500">
                      {m.baptismDate ? new Date(m.baptismDate + 'T00:00:00').toLocaleDateString('pt-BR') : 'Não cadastrado'}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        m.discipuladoCompleted ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {m.discipuladoCompleted ? 'Concluído' : 'Não'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        m.status === 'ativo' ? 'bg-green-50 text-green-700 border border-green-100' :
                        m.status === 'inativo' ? 'bg-red-50 text-red-700 border border-red-100' :
                        m.status === 'afastado' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                        'bg-slate-50 text-slate-600'
                      }`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedMemberFile(m)}
                          className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-lg cursor-pointer"
                          title="Ficha do Membro / Credencial"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {pMembros.edit && (
                          <button
                            onClick={() => handleOpenMemberModal(m)}
                            className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-lg cursor-pointer"
                            title="Editar Dados"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        )}
                        {pMembros.delete && (
                          <button
                            onClick={() => {
                              if (confirm(`Deseja excluir permanentemente o membro ${m.name}?`)) {
                                onDeleteMember(m.id);
                                onLogAction('Excluiu Membro', `Removeu o registro do membro ID ${m.id}`);
                              }
                            }}
                            className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg cursor-pointer"
                            title="Excluir Registro"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredMembers.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                      Nenhum membro encontrado com os critérios de filtragem.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" id="table-visitantes">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Nome Completo</th>
                  <th className="py-3.5 px-4">Contato Telefônico</th>
                  <th className="py-3.5 px-4">Data da Visita</th>
                  <th className="py-3.5 px-4">Convidado por</th>
                  <th className="py-3.5 px-4">Observações</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredVisitors.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-6 font-extrabold text-slate-900">{v.name}</td>
                    <td className="py-4 px-4 font-mono text-slate-600">{v.phone}</td>
                    <td className="py-4 px-4 font-mono text-slate-500">
                      {new Date(v.visitDate + 'T00:00:00').toLocaleDateString('pt-BR')}
                    </td>
                    <td className="py-4 px-4 text-slate-600">{v.invitedBy || 'Visita espontânea'}</td>
                    <td className="py-4 px-4 text-slate-500 italic truncate max-w-[200px]">{v.notes || '-'}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        v.status === 'pendente' ? 'bg-amber-50 border border-amber-200 text-amber-700' :
                        v.status === 'integrado' ? 'bg-green-50 border border-green-200 text-green-700' :
                        'bg-slate-100 border border-slate-200 text-slate-500'
                      }`}>
                        {v.status === 'pendente' ? 'Pendente' : v.status === 'integrado' ? 'Integrado / Membro' : 'Afastou-se'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {pMembros.edit && (
                          <button
                            onClick={() => handleOpenVisitorModal(v)}
                            className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-lg cursor-pointer"
                            title="Editar Visitante"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        )}
                        {pMembros.delete && (
                          <button
                            onClick={() => {
                              if (confirm(`Excluir o visitante ${v.name}?`)) {
                                onDeleteVisitor(v.id);
                                onLogAction('Excluiu Visitante', `Removeu o registro do visitante ID ${v.id}`);
                              }
                            }}
                            className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredVisitors.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                      Nenhum visitante cadastrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal - Cadastrar/Editar Membro */}
      {showMemberModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full border border-slate-200 flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-2xl">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingMember ? 'Editar Registro de Membro' : 'Cadastrar Novo Membro'}
                </h3>
                <p className="text-[11px] text-slate-500">Insira as informações cadastrais e ministeriais correspondentes.</p>
              </div>
              <button onClick={() => setShowMemberModal(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form body */}
            <form onSubmit={handleSaveMember} className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
              
              {/* Section 1: Personal Data */}
              <div className="space-y-4">
                <h4 className="font-bold text-blue-600 uppercase tracking-wider text-[10px] border-b border-blue-100 pb-1.5">1. Dados Pessoais</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1 md:col-span-2">
                    <label className="font-bold text-slate-600">Nome Completo *</label>
                    <input
                      type="text"
                      required
                      value={memberName}
                      onChange={(e) => setMemberName(e.target.value)}
                      placeholder="Nome do irmão/irmã"
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Documento (CPF / RG) *</label>
                    <input
                      type="text"
                      required
                      value={memberDoc}
                      onChange={(e) => setMemberDoc(e.target.value)}
                      placeholder="000.000.000-00"
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Data de Nascimento *</label>
                    <input
                      type="date"
                      required
                      value={memberBirthDate}
                      onChange={(e) => setMemberBirthDate(e.target.value)}
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Gênero *</label>
                    <select
                      value={memberGender}
                      onChange={(e) => setMemberGender(e.target.value as any)}
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700"
                    >
                      <option value="masculino">Masculino</option>
                      <option value="feminino">Feminino</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Estado Civil *</label>
                    <select
                      value={memberMaritalStatus}
                      onChange={(e) => setMemberMaritalStatus(e.target.value as any)}
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700"
                    >
                      <option value="solteiro">Solteiro(a)</option>
                      <option value="casado">Casado(a)</option>
                      <option value="divorciado">Divorciado(a)</option>
                      <option value="viúvo">Viúvo(a)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Telefone *</label>
                    <input
                      type="text"
                      required
                      value={memberPhone}
                      onChange={(e) => setMemberPhone(e.target.value)}
                      placeholder="(21) 99999-9999"
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-mono"
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="font-bold text-slate-600">E-mail</label>
                    <input
                      type="email"
                      value={memberEmail}
                      onChange={(e) => setMemberEmail(e.target.value)}
                      placeholder="exemplo@gmail.com"
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                    />
                  </div>

                  <div className="space-y-1 md:col-span-3">
                    <label className="font-bold text-slate-600">Endereço Residencial Completo</label>
                    <input
                      type="text"
                      value={memberAddress}
                      onChange={(e) => setMemberAddress(e.target.value)}
                      placeholder="Rua, número, complemento, bairro, cidade - UF"
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Filiação: Nome do Pai</label>
                    <input
                      type="text"
                      value={memberFather}
                      onChange={(e) => setMemberFather(e.target.value)}
                      placeholder="Nome do pai"
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="font-bold text-slate-600">Filiação: Nome da Mãe</label>
                    <input
                      type="text"
                      value={memberMother}
                      onChange={(e) => setMemberMother(e.target.value)}
                      placeholder="Nome da mãe"
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Ministerial & Spiritual Data */}
              <div className="space-y-4">
                <h4 className="font-bold text-blue-600 uppercase tracking-wider text-[10px] border-b border-blue-100 pb-1.5">2. Informações Espirituais e Eclesiásticas</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Função / Cargo Eclesiástico *</label>
                    <select
                      value={memberRole}
                      onChange={(e) => setMemberRole(e.target.value as any)}
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700 capitalize"
                    >
                      <option value="membro">Membro Comum</option>
                      <option value="pastor">Pastor Titular / Auxiliar</option>
                      <option value="presbítero">Presbítero</option>
                      <option value="diácono">Diácono</option>
                      <option value="auxiliar">Auxiliar de Trabalho</option>
                      <option value="cooperador">Cooperador</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Status Cadastral *</label>
                    <select
                      value={memberStatus}
                      onChange={(e) => setMemberStatus(e.target.value as any)}
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700"
                    >
                      <option value="ativo">Ativo</option>
                      <option value="inativo">Inativo</option>
                      <option value="afastado">Afastado</option>
                      <option value="transferido">Transferido</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Data Batismo de Águas</label>
                    <input
                      type="date"
                      value={memberBaptismDate}
                      onChange={(e) => setMemberBaptismDate(e.target.value)}
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Data Consagração / Ordenação</label>
                    <input
                      type="date"
                      value={memberConsecrationDate}
                      onChange={(e) => setMemberConsecrationDate(e.target.value)}
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-mono"
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2 flex items-center h-full pt-4">
                    <label className="flex items-center gap-2 font-bold text-slate-700 select-none">
                      <input
                        type="checkbox"
                        checked={memberDiscipulado}
                        onChange={(e) => setMemberDiscipulado(e.target.checked)}
                        className="w-4.5 h-4.5 text-blue-600 border-slate-300 rounded"
                      />
                      <span>Concluiu Curso de Discipulado / Classe de Batismo</span>
                    </label>
                  </div>

                  <div className="space-y-1 md:col-span-3">
                    <label className="font-bold text-slate-600">Observações Secretaria / Restrições</label>
                    <textarea
                      value={memberNotes}
                      onChange={(e) => setMemberNotes(e.target.value)}
                      placeholder="Informações adicionais sobre comportamento, disciplinas ou particularidades..."
                      rows={2}
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Ministerial History Lines */}
              <div className="space-y-4">
                <h4 className="font-bold text-blue-600 uppercase tracking-wider text-[10px] border-b border-blue-100 pb-1.5">3. Linhas do Histórico Ministerial</h4>
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={histText}
                      onChange={(e) => setHistText(e.target.value)}
                      placeholder="Ex: Assumiu a regência do Louvor em Betel (2025)"
                      className="flex-1 border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                    />
                    <button
                      type="button"
                      onClick={addHistoryLine}
                      className="px-4 py-2 bg-slate-800 text-white font-bold rounded-xl flex items-center gap-1 cursor-pointer hover:bg-slate-700"
                    >
                      <Plus className="w-4 h-4" /> Incluir
                    </button>
                  </div>

                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 min-h-[60px] divide-y divide-slate-200/50">
                    {ministerialHistory.map((line, i) => (
                      <div key={i} className="py-1.5 flex items-center justify-between text-slate-700">
                        <span>• {line}</span>
                        <button
                          type="button"
                          onClick={() => setMinisterialHistory(ministerialHistory.filter((_, idx) => idx !== i))}
                          className="text-[10px] font-bold text-red-500 hover:underline cursor-pointer"
                        >
                          Remover
                        </button>
                      </div>
                    ))}
                    {ministerialHistory.length === 0 && (
                      <p className="text-slate-400 italic text-center py-2 text-[11px]">Nenhuma linha de histórico ministerial adicionada ainda.</p>
                    )}
                  </div>
                </div>
              </div>
            </form>

            {/* Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3 rounded-b-2xl">
              <button
                type="button"
                onClick={() => setShowMemberModal(false)}
                className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveMember}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md shadow-blue-600/10 cursor-pointer"
              >
                Salvar Registro
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal - Cadastrar/Editar Visitante */}
      {showVisitorModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-2xl">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingVisitor ? 'Editar Visitante' : 'Novo Registro de Visitante'}
                </h3>
                <p className="text-[11px] text-slate-500">Acompanhamento evangelístico e integração local.</p>
              </div>
              <button onClick={() => setShowVisitorModal(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveVisitor} className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Nome Completo do Visitante *</label>
                <input
                  type="text"
                  required
                  value={vName}
                  onChange={(e) => setVName(e.target.value)}
                  className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Telefone / WhatsApp *</label>
                  <input
                    type="text"
                    required
                    value={vPhone}
                    onChange={(e) => setVPhone(e.target.value)}
                    placeholder="(21) 99999-9999"
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Data da Visita *</label>
                  <input
                    type="date"
                    required
                    value={vDate}
                    onChange={(e) => setVDate(e.target.value)}
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600">E-mail de Contato</label>
                <input
                  type="email"
                  value={vEmail}
                  onChange={(e) => setVEmail(e.target.value)}
                  placeholder="exemplo@visitante.com"
                  className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Convidado por (Irmão/Irmã)</label>
                  <input
                    type="text"
                    value={vInvitedBy}
                    onChange={(e) => setVInvitedBy(e.target.value)}
                    placeholder="Membro ou diário"
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Status de Integração *</label>
                  <select
                    value={vStatus}
                    onChange={(e) => setVStatus(e.target.value as any)}
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700"
                  >
                    <option value="pendente">Pendente de Contato</option>
                    <option value="integrado">Membro integrado</option>
                    <option value="afastado">Desinteressado / Afastado</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600">Anotações do Recebimento / Desejos</label>
                <textarea
                  value={vNotes}
                  onChange={(e) => setVNotes(e.target.value)}
                  placeholder="Ex: Pediu oração pelos filhos, quer fazer discipulado..."
                  rows={3}
                  className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowVisitorModal(false)}
                  className="px-4 py-2 bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-xl font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Registrar Visita
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal - Ficha e Credencial do Membro para Impressão */}
      {selectedMemberFile && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 flex flex-col max-h-[85vh]">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5 uppercase font-mono tracking-wider">
                <FileCheck className="w-4 h-4 text-blue-600" /> Ficha Cadastral Oficial
              </span>
              <button onClick={() => setSelectedMemberFile(null)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 printable" id="member-printable-file">
              
              {/* Header inside printing file */}
              <div className="text-center pb-4 border-b border-slate-200 space-y-1">
                <h3 className="text-base font-extrabold text-slate-900 uppercase">{activeChurch.name}</h3>
                <p className="text-[10px] text-slate-400 font-medium">Ficha Cadastral de Membro Ativo • Registro Geral {selectedMemberFile.id}</p>
                <p className="text-[9px] text-slate-500">{activeChurch.address} • Tel: {activeChurch.phone}</p>
              </div>

              {/* Personal Block */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
                <div className="w-28 h-32 border border-slate-300 rounded-lg bg-slate-100/50 flex flex-col items-center justify-center text-slate-400 font-semibold p-2 flex-shrink-0 mx-auto">
                  {selectedMemberFile.photo ? (
                    <img src={selectedMemberFile.photo} alt={selectedMemberFile.name} className="w-full h-full object-cover rounded-md" />
                  ) : (
                    <div className="text-center space-y-1">
                      <div className="text-3xl font-extrabold text-slate-400">{selectedMemberFile.name.charAt(0)}</div>
                      <span className="text-[8px] uppercase text-slate-400">Fotografia 3x4</span>
                    </div>
                  )}
                </div>

                <div className="md:col-span-3 space-y-3.5 text-xs">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="font-bold text-slate-400 uppercase text-[9px] block">Nome Completo</span>
                      <span className="font-extrabold text-slate-900 text-sm">{selectedMemberFile.name}</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-400 uppercase text-[9px] block">Função / Ministério</span>
                      <span className="font-bold text-blue-700 uppercase">{selectedMemberFile.role}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <span className="font-bold text-slate-400 uppercase text-[9px] block">Documento (CPF)</span>
                      <span className="font-semibold text-slate-700 font-mono">{selectedMemberFile.document}</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-400 uppercase text-[9px] block">Nascimento</span>
                      <span className="font-semibold text-slate-700 font-mono">
                        {new Date(selectedMemberFile.birthDate + 'T00:00:00').toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-400 uppercase text-[9px] block">Estado Civil</span>
                      <span className="font-semibold text-slate-700 capitalize">{selectedMemberFile.maritalStatus}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="font-bold text-slate-400 uppercase text-[9px] block">Telefone</span>
                      <span className="font-semibold text-slate-700 font-mono">{selectedMemberFile.phone}</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-400 uppercase text-[9px] block">E-mail</span>
                      <span className="font-semibold text-slate-700 truncate block">{selectedMemberFile.email}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Spiritual details */}
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="font-bold text-slate-400 uppercase text-[9px] block">Batismo de Águas</span>
                  <span className="font-bold text-slate-800">
                    {selectedMemberFile.baptismDate 
                      ? new Date(selectedMemberFile.baptismDate + 'T00:00:00').toLocaleDateString('pt-BR') 
                      : 'Não Realizado'}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-slate-400 uppercase text-[9px] block">Consagração</span>
                  <span className="font-bold text-slate-800">
                    {selectedMemberFile.consecrationDate 
                      ? new Date(selectedMemberFile.consecrationDate + 'T00:00:00').toLocaleDateString('pt-BR') 
                      : 'Não Consagrado'}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-slate-400 uppercase text-[9px] block">Curso Discipulado</span>
                  <span className={`font-bold ${selectedMemberFile.discipuladoCompleted ? 'text-green-600' : 'text-amber-600'}`}>
                    {selectedMemberFile.discipuladoCompleted ? 'Completo / Concluído' : 'Pendente'}
                  </span>
                </div>
              </div>

              {/* Ministerial lines history */}
              <div className="space-y-2 text-xs">
                <span className="font-bold text-slate-400 uppercase text-[9px] block">Histórico de Atividades & Ordenações</span>
                <div className="border border-slate-200 rounded-xl p-3 bg-white space-y-1.5 divide-y divide-slate-100">
                  {selectedMemberFile.ministerialHistory?.map((line, idx) => (
                    <p key={idx} className="text-slate-700 py-1">• {line}</p>
                  ))}
                  {(!selectedMemberFile.ministerialHistory || selectedMemberFile.ministerialHistory.length === 0) && (
                    <p className="text-slate-400 italic text-center py-2">Nenhuma ocorrência ou ordenação ministerial cadastrada.</p>
                  )}
                </div>
              </div>

              {/* Signatures */}
              <div className="pt-8 border-t border-slate-200 flex justify-between text-center text-[10px] text-slate-500">
                <div className="w-48">
                  <div className="border-b border-slate-400 h-8"></div>
                  <p className="mt-1 font-bold text-slate-700">{activeChurch.pastorName}</p>
                  <p>Presidente / Dirigente</p>
                </div>
                <div className="w-48">
                  <div className="border-b border-slate-400 h-8"></div>
                  <p className="mt-1 font-bold text-slate-700">{selectedMemberFile.name}</p>
                  <p>Membro Assinante</p>
                </div>
              </div>
            </div>

            {/* Footer buttons */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3 rounded-b-2xl">
              <button
                onClick={() => setSelectedMemberFile(null)}
                className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold cursor-pointer text-xs"
              >
                Fechar
              </button>
              <button
                onClick={() => {
                  window.print();
                  onLogAction('Imprimiu Ficha', `Imprimiu ficha de membro oficial para ${selectedMemberFile.name}`);
                }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold flex items-center gap-1 cursor-pointer text-xs"
              >
                <Printer className="w-4 h-4" /> Imprimir Ficha
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
