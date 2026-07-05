import React, { useState, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import MembrosView from './components/MembrosView';
import EbdView from './components/EbdView';
import FinanceiroView from './components/FinanceiroView';
import PatrimonioView from './components/PatrimonioView';
import EclesiasticoView from './components/EclesiasticoView';
import ConfiguracoesView from './components/ConfiguracoesView';
import PlanosPrecosView from './components/PlanosPrecosView';

import {
  INITIAL_CHURCHES,
  INITIAL_USERS,
  INITIAL_MEMBERS,
  INITIAL_VISITORS,
  INITIAL_EVENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CLASSES,
  INITIAL_ENROLLMENTS,
  INITIAL_ATTENDANCES,
  INITIAL_LESSON_REQUESTS,
  INITIAL_ACCOUNTS,
  INITIAL_FINANCIAL_RECORDS,
  INITIAL_PATRIMONIO
} from './utils/dataSeeding';

import { 
  Church, 
  User, 
  Member, 
  Visitor, 
  ChurchEvent, 
  FinancialRecord, 
  FinancialAccount, 
  EbdClass, 
  EbdEnrollment, 
  EbdAttendance, 
  EbdLessonRequest, 
  PatrimonioItem, 
  AuditLog 
} from './types';

export default function App() {
  // Global States
  const [churches, setChurches] = useState<Church[]>(INITIAL_CHURCHES);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<User>(INITIAL_USERS[0]);
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [visitors, setVisitors] = useState<Visitor[]>(INITIAL_VISITORS);
  const [events, setEvents] = useState<ChurchEvent[]>(INITIAL_EVENTS);
  const [financialRecords, setFinancialRecords] = useState<FinancialRecord[]>(INITIAL_FINANCIAL_RECORDS);
  const [accounts, setAccounts] = useState<FinancialAccount[]>(INITIAL_ACCOUNTS);
  const [classes, setClasses] = useState<EbdClass[]>(INITIAL_CLASSES);
  const [enrollments, setEnrollments] = useState<EbdEnrollment[]>(INITIAL_ENROLLMENTS);
  const [attendances, setAttendances] = useState<EbdAttendance[]>(INITIAL_ATTENDANCES);
  const [lessonRequests, setLessonRequests] = useState<EbdLessonRequest[]>(INITIAL_LESSON_REQUESTS);
  const [patrimonio, setPatrimonio] = useState<PatrimonioItem[]>(INITIAL_PATRIMONIO);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);

  // Routing and active scopes
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [activeChurchId, setActiveChurchId] = useState<string>('ch-matriz');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // Derive active church object
  const activeChurch = useMemo(() => {
    return churches.find(c => c.id === activeChurchId) || churches[0];
  }, [churches, activeChurchId]);

  // Logging system
  const handleLogAction = (action: string, details?: string) => {
    const newLog: AuditLog = {
      id: 'log-' + Date.now(),
      userId: currentUser.id,
      userName: currentUser.name,
      action,
      ip: '192.168.1.100',
      date: new Date().toISOString(),
      churchId: activeChurchId,
      details
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  // State manipulation handlers
  const handleAddMember = (m: Member) => setMembers(prev => [m, ...prev]);
  const handleUpdateMember = (m: Member) => setMembers(prev => prev.map(item => item.id === m.id ? m : item));
  const handleDeleteMember = (id: string) => setMembers(prev => prev.filter(m => m.id !== id));
  const handleAddVisitor = (v: Visitor) => setVisitors(prev => [v, ...prev]);
  const handleUpdateVisitor = (v: Visitor) => setVisitors(prev => prev.map(item => item.id === v.id ? v : item));
  const handleDeleteVisitor = (id: string) => setVisitors(prev => prev.filter(v => v.id !== id));

  const handleAddClass = (c: EbdClass) => setClasses(prev => [...prev, c]);
  const handleAddEnrollment = (e: EbdEnrollment) => setEnrollments(prev => [...prev, e]);
  const handleAddAttendance = (a: EbdAttendance) => setAttendances(prev => [a, ...prev]);
  const handleAddLessonRequest = (r: EbdLessonRequest) => setLessonRequests(prev => [r, ...prev]);
  const handleUpdateLessonRequest = (r: EbdLessonRequest) => setLessonRequests(prev => prev.map(item => item.id === r.id ? r : item));

  const handleAddRecord = (r: FinancialRecord) => setFinancialRecords(prev => [r, ...prev]);
  const handleAddAccount = (a: FinancialAccount) => setAccounts(prev => [...prev, a]);

  const handleAddPatrimonio = (p: PatrimonioItem) => setPatrimonio(prev => [p, ...prev]);
  const handleUpdatePatrimonio = (p: PatrimonioItem) => setPatrimonio(prev => prev.map(item => item.id === p.id ? p : item));

  const handleAddEvent = (ev: ChurchEvent) => setEvents(prev => [ev, ...prev]);

  const handleAddChurch = (c: Church) => setChurches(prev => [...prev, c]);
  const handleAddUser = (u: User) => setUsers(prev => [...prev, u]);
  const handleUpdateUser = (u: User) => {
    setUsers(prev => prev.map(item => item.id === u.id ? u : item));
    if (currentUser.id === u.id) {
      setCurrentUser(u);
    }
  };
  const handleUpdateActiveChurch = (c: Church) => {
    setChurches(prev => prev.map(item => item.id === c.id ? c : item));
  };

  // Trial registration handler
  const handleRegisterTrial = (data: {
    churchName: string;
    responsibleName: string;
    whatsapp: string;
    email: string;
  }) => {
    const newChurchId = 'ch-trial-' + Date.now();
    const newChurch: Church = {
      id: newChurchId,
      name: data.churchName,
      type: 'matriz',
      address: 'Pendente Configuração',
      phone: data.whatsapp,
      pastorName: data.responsibleName,
      email: data.email,
      isTrial: true,
      trialExpiresAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString()
    };

    const newUserId = 'usr-trial-' + Date.now();
    const makePermObj = (v: boolean) => ({
      view: v, create: v, edit: v, delete: v, print: v, export: v
    });
    
    const newUser: User = {
      id: newUserId,
      name: data.responsibleName,
      email: data.email.toLowerCase().trim(),
      role: 'admin',
      status: 'active',
      mainChurchId: newChurchId,
      authorizedChurchIds: [newChurchId],
      permissions: {
        dashboard: makePermObj(true),
        membros: makePermObj(true),
        ebd: makePermObj(true),
        financeiro: makePermObj(true),
        patrimonio: makePermObj(true),
        eclesiastico: makePermObj(true),
        agenda: makePermObj(true),
        configuracoes: makePermObj(true)
      },
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
    };

    setChurches(prev => [...prev, newChurch]);
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    setActiveChurchId(newChurchId);
    setCurrentView('dashboard');
    
    const newLog: AuditLog = {
      id: 'log-' + Date.now(),
      userId: newUserId,
      userName: data.responsibleName,
      action: 'Cadastro de Trial',
      ip: '192.168.1.100',
      date: new Date().toISOString(),
      churchId: newChurchId,
      details: `Nova igreja trial criada: ${data.churchName} pelo responsável ${data.responsibleName}`
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  // Switch between mock user accounts (for permission testing)
  const handleSwitchUser = (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (target) {
      setCurrentUser(target);
      handleLogAction('Alternou Operador', `Alternou para operador de teste: ${target.name}`);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans" id="app-root">
      
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={currentView}
        setActiveTab={setCurrentView}
        currentUser={currentUser}
        churches={churches}
        activeChurchId={activeChurchId}
        setActiveChurchId={setActiveChurchId}
        onLogout={() => {
          handleLogAction('Logout do Sistema', 'Sessão do operador encerrada');
          alert('Sessão de teste encerrada com sucesso!');
        }}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
      />

      {/* Main Panel Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Header Block */}
        <Header
          activeTab={currentView}
          currentUser={currentUser}
          onProfileSwitch={(role) => {
            const u = users.find(usr => usr.role === role);
            if (u) {
              setCurrentUser(u);
              handleLogAction('Alternou Operador', `Alternou para operador de teste: ${u.name}`);
            }
          }}
          activeChurchId={activeChurchId}
          churches={churches}
          setIsSidebarOpen={setIsSidebarOpen}
          onTriggerBackup={() => {
            handleLogAction('Backup do Sistema', 'Efetuou download de segurança dos dados da igreja em formato JSON.');
            alert('Backup JSON gerado e salvo com sucesso na central de auditoria!');
          }}
        />

        {/* Scrollable View Containment */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 focus:outline-none custom-scrollbar bg-[#f8fafc]">
          {currentView === 'dashboard' && (
            <DashboardView
              members={members}
              records={financialRecords}
              events={events}
              logs={auditLogs}
              activeChurch={activeChurch}
              allChurchesCount={churches.length}
              onUpgradeClick={() => setCurrentView('planos')}
            />
          )}

          {currentView === 'membros' && (
            <MembrosView
              members={members}
              visitors={visitors}
              currentUser={currentUser}
              activeChurch={activeChurch}
              onAddMember={handleAddMember}
              onUpdateMember={handleUpdateMember}
              onAddVisitor={handleAddVisitor}
              onUpdateVisitor={handleUpdateVisitor}
              onDeleteMember={handleDeleteMember}
              onDeleteVisitor={handleDeleteVisitor}
              onLogAction={handleLogAction}
            />
          )}

          {currentView === 'ebd' && (
            <EbdView
              classes={classes}
              enrollments={enrollments}
              attendances={attendances}
              lessonRequests={lessonRequests}
              members={members}
              currentUser={currentUser}
              activeChurch={activeChurch}
              onAddClass={handleAddClass}
              onAddEnrollment={handleAddEnrollment}
              onAddAttendance={handleAddAttendance}
              onAddLessonRequest={handleAddLessonRequest}
              onUpdateLessonRequest={handleUpdateLessonRequest}
              onLogAction={handleLogAction}
            />
          )}

          {currentView === 'financeiro' && (
            <FinanceiroView
              records={financialRecords}
              accounts={accounts}
              members={members}
              currentUser={currentUser}
              activeChurch={activeChurch}
              onAddRecord={handleAddRecord}
              onAddAccount={handleAddAccount}
              onLogAction={handleLogAction}
            />
          )}

          {currentView === 'patrimonio' && (
            <PatrimonioView
              items={patrimonio}
              currentUser={currentUser}
              activeChurch={activeChurch}
              onAddItem={handleAddPatrimonio}
              onUpdateItem={handleUpdatePatrimonio}
              onLogAction={handleLogAction}
            />
          )}

          {currentView === 'eclesiastico' && (
            <EclesiasticoView
              members={members}
              currentUser={currentUser}
              activeChurch={activeChurch}
              onLogAction={handleLogAction}
            />
          )}

          {currentView === 'planos' && (
            <PlanosPrecosView
              onRegisterTrial={handleRegisterTrial}
              onLogAction={handleLogAction}
            />
          )}

          {currentView === 'configuracoes' && (
            <ConfiguracoesView
              users={users}
              churches={churches}
              auditLogs={auditLogs}
              currentUser={currentUser}
              activeChurch={activeChurch}
              onAddChurch={handleAddChurch}
              onAddUser={handleAddUser}
              onUpdateUser={handleUpdateUser}
              onUpdateActiveChurch={handleUpdateActiveChurch}
              onLogAction={handleLogAction}
            />
          )}
        </main>
      </div>
    </div>
  );
}
