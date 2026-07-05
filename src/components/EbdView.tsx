import React, { useState } from 'react';
import { 
  BookOpen, 
  UserCheck, 
  Plus, 
  Calendar, 
  GraduationCap, 
  CheckCircle, 
  AlertCircle, 
  DollarSign, 
  FileText, 
  Users, 
  Bookmark,
  Check,
  X,
  PlusCircle,
  FileCheck2
} from 'lucide-react';
import { EbdClass, EbdEnrollment, EbdAttendance, EbdLessonRequest, Member, User, Church } from '../types';

interface EbdViewProps {
  classes: EbdClass[];
  enrollments: EbdEnrollment[];
  attendances: EbdAttendance[];
  lessonRequests: EbdLessonRequest[];
  members: Member[];
  currentUser: User;
  activeChurch: Church;
  onAddClass: (c: EbdClass) => void;
  onAddEnrollment: (e: EbdEnrollment) => void;
  onAddAttendance: (a: EbdAttendance) => void;
  onAddLessonRequest: (r: EbdLessonRequest) => void;
  onUpdateLessonRequest: (r: EbdLessonRequest) => void;
  onLogAction: (action: string, details?: string) => void;
}

export default function EbdView({
  classes,
  enrollments,
  attendances,
  lessonRequests,
  members,
  currentUser,
  activeChurch,
  onAddClass,
  onAddEnrollment,
  onAddAttendance,
  onAddLessonRequest,
  onUpdateLessonRequest,
  onLogAction
}: EbdViewProps) {
  // Tabs
  const [activeTab, setActiveTab] = useState<'classes' | 'attendance' | 'requests'>('classes');

  // Filter lists based on active church
  const localClasses = classes.filter(c => c.churchId === activeChurch.id);
  const localMembers = members.filter(m => m.churchId === activeChurch.id);

  // States for Modals
  const [showClassModal, setShowClassModal] = useState(false);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);

  // Form states - Class
  const [className, setClassName] = useState('');
  const [classTeacher, setClassTeacher] = useState('');
  const [classAgeGroup, setClassAgeGroup] = useState('Adultos');
  const [classRoom, setClassRoom] = useState('');

  // Form states - Enroll
  const [selectedEnrollClassId, setSelectedEnrollClassId] = useState('');
  const [selectedEnrollMemberId, setSelectedEnrollMemberId] = useState('');

  // Form states - Attendance Roll Call
  const [rollClassId, setRollClassId] = useState('');
  const [rollDate, setRollDate] = useState(new Date().toISOString().split('T')[0]);
  const [rollLessonTopic, setRollLessonTopic] = useState('');
  const [rollBibleReadings, setRollBibleReadings] = useState(0);
  const [rollOffering, setRollOffering] = useState(0);
  const [presentStudentIds, setPresentStudentIds] = useState<string[]>([]);

  // Form states - Lesson Request
  const [reqClassId, setReqClassId] = useState('');
  const [reqTitle, setReqTitle] = useState('');
  const [reqQuantity, setReqQuantity] = useState(1);

  // ACL Permissions
  const pEbd = currentUser.permissions.ebd;

  // Derive enrollments for current church classes
  const localClassIds = localClasses.map(c => c.id);
  const localEnrollments = enrollments.filter(e => localClassIds.includes(e.classId));
  const localAttendances = attendances.filter(a => localClassIds.includes(a.classId));
  const localRequests = lessonRequests.filter(r => localClassIds.includes(r.classId));

  // Compute stats
  const totalStudents = localEnrollments.length;
  const totalClasses = localClasses.length;
  const totalOfferings = localAttendances.reduce((sum, a) => sum + a.offeringAmount, 0);

  // Handle saving new class
  const handleSaveClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!className.trim() || !classTeacher.trim()) return;

    const newClass: EbdClass = {
      id: 'cl-' + Date.now(),
      churchId: activeChurch.id,
      name: className.trim(),
      teacherName: classTeacher.trim(),
      ageGroup: classAgeGroup,
      room: classRoom.trim() || undefined
    };

    onAddClass(newClass);
    onLogAction('Criou Classe EBD', `Criou classe EBD: ${newClass.name}`);
    setShowClassModal(false);
    setClassName('');
    setClassTeacher('');
    setClassRoom('');
  };

  // Handle saving Enrollment
  const handleSaveEnrollment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnrollClassId || !selectedEnrollMemberId) return;

    // Check if already enrolled
    const exists = enrollments.some(en => en.classId === selectedEnrollClassId && en.memberId === selectedEnrollMemberId);
    if (exists) {
      alert('Membro já está matriculado nesta classe EBD!');
      return;
    }

    const newEnroll: EbdEnrollment = {
      id: 'en-' + Date.now(),
      classId: selectedEnrollClassId,
      memberId: selectedEnrollMemberId,
      enrolledAt: new Date().toISOString().split('T')[0]
    };

    onAddEnrollment(newEnroll);
    const mName = members.find(m => m.id === selectedEnrollMemberId)?.name;
    const cName = classes.find(c => c.id === selectedEnrollClassId)?.name;
    onLogAction('Matriculou Aluno EBD', `Matriculou ${mName} na classe ${cName}`);
    setShowEnrollModal(false);
  };

  // Handle submitting Attendance Roll Call
  const handleSaveAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rollClassId || !rollLessonTopic.trim()) return;

    const classEnrolls = enrollments.filter(en => en.classId === rollClassId);
    const studentIds = classEnrolls.map(en => en.memberId);
    
    const absentStudentIds = studentIds.filter(id => !presentStudentIds.includes(id));

    const newAttendance: EbdAttendance = {
      id: 'att-' + Date.now(),
      classId: rollClassId,
      date: rollDate,
      presentMemberIds: presentStudentIds,
      absentMemberIds: absentStudentIds,
      lessonTopic: rollLessonTopic.trim(),
      bibleReadCount: rollBibleReadings,
      offeringAmount: Number(rollOffering)
    };

    onAddAttendance(newAttendance);
    const cName = classes.find(c => c.id === rollClassId)?.name;
    onLogAction('Registrou Chamada EBD', `Fez chamada da classe ${cName} para a lição: "${rollLessonTopic}"`);
    
    // Reset roll call states
    setRollClassId('');
    setRollLessonTopic('');
    setRollBibleReadings(0);
    setRollOffering(0);
    setPresentStudentIds([]);
    alert('Frequência e chamada gravadas com sucesso!');
  };

  // Trigger loading students list when class changes in roll-call screen
  const handleRollClassChange = (classId: string) => {
    setRollClassId(classId);
    const classEnrolls = enrollments.filter(en => en.classId === classId);
    // Auto preset everyone as present
    setPresentStudentIds(classEnrolls.map(en => en.memberId));
  };

  // Toggle present state checkbox
  const toggleStudentAttendance = (memberId: string) => {
    if (presentStudentIds.includes(memberId)) {
      setPresentStudentIds(presentStudentIds.filter(id => id !== memberId));
    } else {
      setPresentStudentIds([...presentStudentIds, memberId]);
    }
  };

  // Handle lesson material request
  const handleSaveLessonRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqClassId || !reqTitle.trim()) return;

    const newRequest: EbdLessonRequest = {
      id: 'lr-' + Date.now(),
      classId: reqClassId,
      requestedBy: currentUser.name,
      lessonTitle: reqTitle.trim(),
      quantity: reqQuantity,
      status: 'pendente',
      orderDate: new Date().toISOString().split('T')[0]
    };

    onAddLessonRequest(newRequest);
    onLogAction('Pediu Lições EBD', `Pediu ${reqQuantity}x da lição "${reqTitle}"`);
    setShowRequestModal(false);
    setReqClassId('');
    setReqTitle('');
    setReqQuantity(1);
  };

  return (
    <div className="space-y-6" id="ebd-view">
      
      {/* Overview stats of EBD */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Turmas Ativas</span>
            <span className="text-2xl font-extrabold text-slate-900">{totalClasses}</span>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <GraduationCap className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Matrículas Totais</span>
            <span className="text-2xl font-extrabold text-slate-900">{totalStudents}</span>
          </div>
          <div className="p-3 bg-green-50 text-green-600 rounded-xl">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Total Chamadas</span>
            <span className="text-2xl font-extrabold text-slate-900">{localAttendances.length} domingos</span>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Ofertas EBD Coletadas</span>
            <span className="text-xl font-extrabold text-slate-900 text-blue-600">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalOfferings)}
            </span>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Sub tabs header */}
      <div className="bg-white p-4 border border-slate-200 rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 border border-slate-200 p-1 bg-slate-50 rounded-xl">
          <button
            onClick={() => setActiveTab('classes')}
            className={`text-xs font-bold px-4 py-2 rounded-lg cursor-pointer ${
              activeTab === 'classes' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
            }`}
          >
            Turmas e Alunos
          </button>
          <button
            onClick={() => setActiveTab('attendance')}
            className={`text-xs font-bold px-4 py-2 rounded-lg cursor-pointer ${
              activeTab === 'attendance' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
            }`}
          >
            Registrar Chamada
          </button>
          <button
            onClick={() => setActiveTab('requests')}
            className={`text-xs font-bold px-4 py-2 rounded-lg cursor-pointer ${
              activeTab === 'requests' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
            }`}
          >
            Pedidos de Revistas ({localRequests.length})
          </button>
        </div>

        {/* Quick controls depending on tab */}
        {pEbd.create && activeTab === 'classes' && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowEnrollModal(true)}
              className="px-3.5 py-2 border border-slate-200 hover:border-slate-300 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer bg-white"
            >
              <Users className="w-4 h-4" /> Matricular Aluno
            </button>
            <button
              onClick={() => setShowClassModal(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/10 flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Nova Turma
            </button>
          </div>
        )}

        {pEbd.create && activeTab === 'requests' && (
          <button
            onClick={() => setShowRequestModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Pedir Lições CPAD
          </button>
        )}
      </div>

      {/* Main Area */}
      {activeTab === 'classes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Turmas List (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-800">Turmas Cadastradas na Unidade</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {localClasses.map(c => {
                const classEnrollCount = enrollments.filter(e => e.classId === c.id).length;
                return (
                  <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">
                          {c.ageGroup}
                        </span>
                        {c.room && (
                          <span className="text-[10px] text-slate-400 font-mono">Sala: {c.room}</span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">{c.name}</h4>
                      <p className="text-xs text-slate-500">Professor: <strong className="text-slate-700">{c.teacherName}</strong></p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-medium">{classEnrollCount} alunos matriculados</span>
                      <button 
                        onClick={() => {
                          setSelectedEnrollClassId(c.id);
                          setShowEnrollModal(true);
                        }}
                        className="text-xs text-blue-600 font-bold hover:underline cursor-pointer"
                      >
                        Matricular +
                      </button>
                    </div>
                  </div>
                );
              })}
              {localClasses.length === 0 && (
                <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-400 text-xs col-span-2">
                  Nenhuma turma EBD criada para esta congregação.
                </div>
              )}
            </div>
          </div>

          {/* Enrolled Students list sidebar (1 col) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Alunos Matriculados</h4>
              <p className="text-[11px] text-slate-400">Verificação de matrículas por classe</p>
            </div>

            <div className="space-y-3.5 divide-y divide-slate-100 max-h-[360px] overflow-y-auto pr-2 custom-scrollbar text-xs">
              {localEnrollments.map(en => {
                const sName = members.find(m => m.id === en.memberId)?.name || 'Membro Excluído';
                const cName = classes.find(c => c.id === en.classId)?.name || 'Classe Não Encontrada';
                return (
                  <div key={en.id} className="pt-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-800 block">{sName}</span>
                      <span className="text-[10px] text-blue-600 font-semibold">{cName}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">
                      Desde: {new Date(en.enrolledAt + 'T00:00:00').toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                );
              })}
              {localEnrollments.length === 0 && (
                <p className="text-center text-slate-400 italic py-12">Sem matrículas efetuadas.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Chamada / Frequência Tab */}
      {activeTab === 'attendance' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="border-b border-slate-100 pb-4 mb-6">
            <h3 className="text-sm font-extrabold text-slate-950">Lançamento de Frequência e Relatório de Aula</h3>
            <p className="text-xs text-slate-400">Selecione a classe e registre a presença dos matriculados.</p>
          </div>

          <form onSubmit={handleSaveAttendance} className="space-y-6 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Classe EBD *</label>
                <select
                  required
                  value={rollClassId}
                  onChange={(e) => handleRollClassChange(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700"
                >
                  <option value="">Selecione a Turma...</option>
                  {localClasses.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600">Data da Aula *</label>
                <input
                  type="date"
                  required
                  value={rollDate}
                  onChange={(e) => setRollDate(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono"
                />
              </div>

              <div className="space-y-1 md:col-span-2">
                <label className="font-bold text-slate-600">Tema da Lição Ministrada *</label>
                <input
                  type="text"
                  required
                  value={rollLessonTopic}
                  onChange={(e) => setRollLessonTopic(e.target.value)}
                  placeholder="Ex: Lição 12 - A Família Sob Ataque"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Quantidade de Bíblias Lidas/Contadas</label>
                <input
                  type="number"
                  value={rollBibleReadings}
                  onChange={(e) => setRollBibleReadings(Number(e.target.value))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Valor de Oferta EBD Coletado (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={rollOffering}
                  onChange={(e) => setRollOffering(Number(e.target.value))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono text-green-700"
                />
              </div>
            </div>

            {/* Students Presence list checkboxes */}
            {rollClassId && (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h4 className="font-bold text-slate-800">Frequência dos Alunos Matriculados</h4>
                  <span className="text-[10px] text-slate-400 uppercase font-mono">Presença Simbólica (Desmarcado = Falta)</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {enrollments.filter(en => en.classId === rollClassId).map(en => {
                    const student = members.find(m => m.id === en.memberId);
                    if (!student) return null;
                    const isPresent = presentStudentIds.includes(student.id);
                    return (
                      <div 
                        key={en.id} 
                        onClick={() => toggleStudentAttendance(student.id)}
                        className={`p-3 border rounded-xl flex items-center justify-between cursor-pointer select-none transition-all ${
                          isPresent ? 'bg-blue-50/60 border-blue-200 text-blue-900 font-bold' : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div className={`w-5 h-5 rounded border flex items-center justify-center ${
                            isPresent ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-300'
                          }`}>
                            {isPresent && <Check className="w-3.5 h-3.5" />}
                          </div>
                          <span>{student.name}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 capitalize">{student.role}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={!rollClassId || !rollLessonTopic.trim()}
                className="px-6 py-2.5 bg-blue-600 disabled:bg-slate-200 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md shadow-blue-600/10 cursor-pointer text-xs"
              >
                Gravar Chamada e Lição
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Pedidos de Lições Tab */}
      {activeTab === 'requests' && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase">
                <th className="py-3 px-6">ID / Data</th>
                <th className="py-3 px-4">Classe Solicitante</th>
                <th className="py-3 px-4">Revista / Título</th>
                <th className="py-3 px-4 text-center">Quantidade</th>
                <th className="py-3 px-4">Solicitante</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {localRequests.map(r => {
                const cName = classes.find(c => c.id === r.classId)?.name || 'Classe Geral';
                return (
                  <tr key={r.id} className="hover:bg-slate-50/60">
                    <td className="py-4 px-6 font-mono text-slate-500">
                      <span className="block font-bold">#{r.id.slice(-4)}</span>
                      <span className="text-[9px]">{new Date(r.orderDate + 'T00:00:00').toLocaleDateString('pt-BR')}</span>
                    </td>
                    <td className="py-4 px-4 font-bold text-slate-800">{cName}</td>
                    <td className="py-4 px-4 font-semibold text-slate-600">{r.lessonTitle}</td>
                    <td className="py-4 px-4 text-center font-bold text-slate-700">{r.quantity} un</td>
                    <td className="py-4 px-4 text-slate-500">{r.requestedBy}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        r.status === 'pendente' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        r.status === 'aprovado' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
                        'bg-green-50 text-green-700 border border-green-200'
                      }`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end gap-2">
                        {r.status === 'pendente' && pEbd.edit && (
                          <button
                            onClick={() => {
                              onUpdateLessonRequest({ ...r, status: 'aprovado' });
                              onLogAction('Aprovou Pedido EBD', `Aprovou pedido de lições ID ${r.id}`);
                            }}
                            className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-lg border border-indigo-200 hover:bg-indigo-100 cursor-pointer"
                          >
                            Aprovar
                          </button>
                        )}
                        {r.status === 'aprovado' && pEbd.edit && (
                          <button
                            onClick={() => {
                              onUpdateLessonRequest({ ...r, status: 'entregue' });
                              onLogAction('Entregou Pedido EBD', `Entregou pedido de lições ID ${r.id}`);
                            }}
                            className="text-[10px] bg-green-50 text-green-700 font-bold px-2.5 py-1 rounded-lg border border-green-200 hover:bg-green-100 cursor-pointer"
                          >
                            Entregar
                          </button>
                        )}
                        <span className="text-[10px] text-slate-400 italic">
                          {r.status === 'entregue' ? 'Finalizado' : ''}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {localRequests.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">Nenhum pedido de revista pendente ou entregue.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal - Nova Turma */}
      {showClassModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-2xl">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Nova Classe EBD</h4>
                <p className="text-[11px] text-slate-500">Crie uma nova sala ou faixa etária de estudo.</p>
              </div>
              <button onClick={() => setShowClassModal(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveClass} className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Nome da Classe / Turma *</label>
                <input
                  type="text"
                  required
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="Ex: Classe Novos Convertidos"
                  className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600">Professor Responsável *</label>
                <input
                  type="text"
                  required
                  value={classTeacher}
                  onChange={(e) => setClassTeacher(e.target.value)}
                  placeholder="Nome do professor ou instrutor"
                  className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Faixa Etária / Grupo *</label>
                  <input
                    type="text"
                    required
                    value={classAgeGroup}
                    onChange={(e) => setClassAgeGroup(e.target.value)}
                    placeholder="Ex: 15 a 25 anos"
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Sala de Aula / Anexo</label>
                  <input
                    type="text"
                    value={classRoom}
                    onChange={(e) => setClassRoom(e.target.value)}
                    placeholder="Ex: Sala 02 do Templo Sede"
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowClassModal(false)}
                  className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Cadastrar Turma
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal - Matricular Aluno */}
      {showEnrollModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-2xl">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Matricular Aluno EBD</h4>
                <p className="text-[11px] text-slate-500">Inscrever um membro cadastrado em uma classe.</p>
              </div>
              <button onClick={() => setShowEnrollModal(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEnrollment} className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Escolha a Classe EBD *</label>
                <select
                  required
                  value={selectedEnrollClassId}
                  onChange={(e) => setSelectedEnrollClassId(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700"
                >
                  <option value="">Selecione...</option>
                  {localClasses.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.ageGroup})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600">Escolha o Membro *</label>
                <select
                  required
                  value={selectedEnrollMemberId}
                  onChange={(e) => setSelectedEnrollMemberId(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700"
                >
                  <option value="">Selecione...</option>
                  {localMembers.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                  ))}
                </select>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowEnrollModal(false)}
                  className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Efetuar Matrícula
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal - Pedir lição */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-2xl">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Solicitar Revistas CPAD</h4>
                <p className="text-[11px] text-slate-500">Enviar solicitação de material para a Secretaria Geral.</p>
              </div>
              <button onClick={() => setShowRequestModal(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLessonRequest} className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Classe Beneficiada *</label>
                <select
                  required
                  value={reqClassId}
                  onChange={(e) => setReqClassId(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700"
                >
                  <option value="">Selecione...</option>
                  {localClasses.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600">Título / Revista Solicitada *</label>
                <input
                  type="text"
                  required
                  value={reqTitle}
                  onChange={(e) => setReqTitle(e.target.value)}
                  placeholder="Ex: CPAD Lições Bíblicas - Jovens - 3º Trimestre 2026"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600">Quantidade de Cópias Requeridas *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={reqQuantity}
                  onChange={(e) => setReqQuantity(Number(e.target.value))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Enviar Solicitação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
