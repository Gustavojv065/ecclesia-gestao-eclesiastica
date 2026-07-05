import React, { useState } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  CreditCard, 
  Wallet, 
  Plus, 
  Printer, 
  FileSpreadsheet, 
  Eye, 
  X, 
  ArrowUpRight, 
  ArrowDownRight, 
  Users, 
  FileText,
  BadgeAlert,
  Sliders,
  Sparkles
} from 'lucide-react';
import { FinancialRecord, FinancialAccount, Member, User, Church } from '../types';

interface FinanceiroViewProps {
  records: FinancialRecord[];
  accounts: FinancialAccount[];
  members: Member[];
  currentUser: User;
  activeChurch: Church;
  onAddRecord: (r: FinancialRecord) => void;
  onAddAccount: (a: FinancialAccount) => void;
  onLogAction: (action: string, details?: string) => void;
}

export default function FinanceiroView({
  records,
  accounts,
  members,
  currentUser,
  activeChurch,
  onAddRecord,
  onAddAccount,
  onLogAction
}: FinanceiroViewProps) {
  // Tabs: 'ledger' (livro caixa) | 'reports' (balancete / DRE) | 'accounts' (contas)
  const [activeTab, setActiveTab] = useState<'ledger' | 'reports' | 'accounts'>('ledger');

  // Search / filters
  const [filterType, setFilterType] = useState<'' | 'receita' | 'despesa'>('');
  const [filterCategory, setFilterCategory] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');

  // Modals state
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [modalType, setModalType] = useState<'receita' | 'despesa'>('receita');
  const [selectedReceiptRecord, setSelectedReceiptRecord] = useState<FinancialRecord | null>(null);
  const [showAccountModal, setShowAccountModal] = useState(false);

  // Form State - Transaction
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('Dízimo');
  const [txDate, setTxDate] = useState(new Date().toISOString().split('T')[0]);
  const [txDescription, setTxDescription] = useState('');
  const [txMethod, setTxMethod] = useState<'dinheiro' | 'pix' | 'cartao' | 'boleto' | 'transferência'>('pix');
  const [txAccountId, setTxAccountId] = useState(accounts[0]?.id || '');
  const [txMemberId, setTxMemberId] = useState('');
  const [txStatus, setTxStatus] = useState<'pago' | 'pendente'>('pago');

  // Form State - Account
  const [accName, setAccName] = useState('');
  const [accType, setAccType] = useState<'caixa' | 'banco'>('caixa');
  const [accBalance, setAccBalance] = useState('');
  const [accBank, setAccBank] = useState('');
  const [accNumber, setAccNumber] = useState('');

  // ACL Controls
  const pFin = currentUser.permissions.financeiro;

  // Filter local data (by active church)
  const localRecords = records.filter(r => r.churchId === activeChurch.id);
  const localMembers = members.filter(m => m.churchId === activeChurch.id);

  // Filter records in the table
  const filteredRecords = localRecords.filter(r => {
    const matchesType = filterType ? r.type === filterType : true;
    const matchesCategory = filterCategory ? r.category.toLowerCase().includes(filterCategory.toLowerCase()) : true;
    const matchesAccount = selectedAccountId ? r.accountId === selectedAccountId : true;
    return matchesType && matchesCategory && matchesAccount;
  });

  // Category aggregate totals (for DRE report)
  const revenueCategories = ['Dízimo', 'Oferta', 'Oferta Missionária', 'Oferta EBD', 'Outras Receitas'];
  const expenseCategories = ['Energia Elétrica', 'Água e Saneamento', 'Aluguel de Imóvel', 'Salários e Encargos', 'Manutenção e Obras', 'Missões e Ação Social', 'Eventos e Confraternizações', 'Outras Despesas'];

  const getSumByCategory = (cat: string, type: 'receita' | 'despesa') => {
    return localRecords
      .filter(r => r.type === type && r.category.toLowerCase() === cat.toLowerCase())
      .reduce((sum, r) => sum + r.amount, 0);
  };

  const totalRevenues = localRecords.filter(r => r.type === 'receita').reduce((sum, r) => sum + r.amount, 0);
  const totalExpenses = localRecords.filter(r => r.type === 'despesa').reduce((sum, r) => sum + r.amount, 0);
  const localNetProfit = totalRevenues - totalExpenses;

  // Formatting helper
  const formatBRL = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  // Open Transaction entry modal
  const handleOpenRecordModal = (type: 'receita' | 'despesa') => {
    if (!pFin.create) return;
    setModalType(type);
    setTxAmount('');
    setTxCategory(type === 'receita' ? 'Dízimo' : 'Energia Elétrica');
    setTxDate(new Date().toISOString().split('T')[0]);
    setTxDescription('');
    setTxMethod('pix');
    setTxAccountId(accounts[0]?.id || '');
    setTxMemberId('');
    setTxStatus('pago');
    setShowRecordModal(true);
  };

  // Save transaction record
  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txAmount || Number(txAmount) <= 0 || !txAccountId) return;

    const receiptNum = modalType === 'receita' ? `REC-2026-${Math.floor(1000 + Math.random() * 9000)}` : undefined;

    const newRec: FinancialRecord = {
      id: 'f-' + Date.now(),
      churchId: activeChurch.id,
      type: modalType,
      category: txCategory,
      amount: Number(txAmount),
      date: txDate,
      description: txDescription.trim() || `${txCategory} - Lançamento Automático`,
      paymentMethod: txMethod,
      accountId: txAccountId,
      memberId: txMemberId || undefined,
      status: txStatus,
      receiptNumber: receiptNum
    };

    onAddRecord(newRec);
    onLogAction(
      `Lançou ${modalType === 'receita' ? 'Receita' : 'Despesa'}`,
      `Registrou lançamento de ${newRec.category} no valor de ${formatBRL(newRec.amount)}`
    );
    setShowRecordModal(false);
  };

  // Save new Bank Account / Caixa Box
  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accName.trim()) return;

    const newAcc: FinancialAccount = {
      id: 'acc-' + Date.now(),
      name: accName.trim(),
      type: accType,
      balance: Number(accBalance) || 0,
      bankName: accBank.trim() || undefined,
      accountNumber: accNumber.trim() || undefined
    };

    onAddAccount(newAcc);
    onLogAction('Criou Conta Financeira', `Criou conta/caixa: ${newAcc.name}`);
    setShowAccountModal(false);
    setAccName('');
    setAccBalance('');
    setAccBank('');
    setAccNumber('');
  };

  return (
    <div className="space-y-6" id="financeiro-view">
      
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase block tracking-wider">Total Entradas (Receitas)</span>
            <span className="text-2xl font-extrabold text-green-700">{formatBRL(totalRevenues)}</span>
          </div>
          <div className="p-3.5 bg-green-50 text-green-600 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase block tracking-wider">Total Saídas (Despesas)</span>
            <span className="text-2xl font-extrabold text-rose-700">{formatBRL(totalExpenses)}</span>
          </div>
          <div className="p-3.5 bg-rose-50 text-rose-600 rounded-xl">
            <TrendingDown className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase block tracking-wider">Superávit Líquido do Caixa</span>
            <span className={`text-2xl font-extrabold ${localNetProfit >= 0 ? 'text-blue-700' : 'text-red-700'}`}>
              {formatBRL(localNetProfit)}
            </span>
          </div>
          <div className="p-3.5 bg-blue-50 text-blue-600 rounded-xl">
            <Wallet className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Selector and Action Belt */}
      <div className="bg-white p-4 border border-slate-200 rounded-2xl shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        {/* Sub Navigation */}
        <div className="flex items-center gap-1 border border-slate-100 p-1 bg-slate-50 rounded-xl self-start">
          <button
            onClick={() => setActiveTab('ledger')}
            className={`text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-colors ${
              activeTab === 'ledger' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Livro Caixa (Lançamentos)
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-colors ${
              activeTab === 'reports' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            DRE e Balancete
          </button>
          <button
            onClick={() => setActiveTab('accounts')}
            className={`text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-colors ${
              activeTab === 'accounts' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Caixas e Contas Bancárias
          </button>
        </div>

        {/* Quick entry Buttons */}
        {pFin.create && activeTab !== 'reports' && (
          <div className="flex items-center gap-2">
            {activeTab === 'accounts' ? (
              <button
                onClick={() => setShowAccountModal(true)}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                id="btn-add-account"
              >
                <Plus className="w-4 h-4" /> Novo Caixa / Conta
              </button>
            ) : (
              <>
                <button
                  onClick={() => handleOpenRecordModal('despesa')}
                  className="px-4 py-2.5 bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                  id="btn-add-expense"
                >
                  <ArrowDownRight className="w-4 h-4 text-rose-600" /> Lançar Despesa
                </button>
                <button
                  onClick={() => handleOpenRecordModal('receita')}
                  className="px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-xs font-bold shadow-md shadow-green-600/10 flex items-center gap-1.5 cursor-pointer transition-colors"
                  id="btn-add-revenue"
                >
                  <ArrowUpRight className="w-4 h-4 text-white" /> Lançar Receita
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Main Sections */}
      {activeTab === 'ledger' && (
        <div className="space-y-4">
          
          {/* Table Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700"
            >
              <option value="">Tipo (Todos)</option>
              <option value="receita">Entrada (Receita)</option>
              <option value="despesa">Saída (Despesa)</option>
            </select>

            <input
              type="text"
              placeholder="Buscar categoria (Ex: Dízimo, Luz)..."
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="text-xs bg-white border border-slate-200 rounded-xl px-4 py-2 outline-none w-64 shadow-sm"
            />

            <select
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700"
            >
              <option value="">Conta / Caixa (Todas)</option>
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>{acc.name}</option>
              ))}
            </select>
          </div>

          {/* Ledger Table */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse" id="table-financial-ledger">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase">
                    <th className="py-3 px-6">Data</th>
                    <th className="py-3 px-4">Fluxo</th>
                    <th className="py-3 px-4">Categoria</th>
                    <th className="py-3 px-4">Descrição do Lançamento</th>
                    <th className="py-3 px-4 text-right">Valor</th>
                    <th className="py-3 px-4">Meio Pagamento</th>
                    <th className="py-3 px-6 text-right">Recibo / Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredRecords.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-6 font-mono text-slate-500">
                        {new Date(r.date + 'T00:00:00').toLocaleDateString('pt-BR')}
                      </td>
                      <td className="py-4 px-4 font-bold">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] uppercase ${
                          r.type === 'receita' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                          {r.type === 'receita' ? 'Entrada' : 'Saída'}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-semibold text-slate-700">
                        {r.category}
                      </td>
                      <td className="py-4 px-4 text-slate-600 truncate max-w-[280px]">
                        {r.description}
                      </td>
                      <td className={`py-4 px-4 text-right font-bold text-sm ${r.type === 'receita' ? 'text-green-700' : 'text-red-700'}`}>
                        {r.type === 'receita' ? '+' : '-'}{formatBRL(r.amount)}
                      </td>
                      <td className="py-4 px-4 font-mono text-slate-500 uppercase text-[10px]">
                        {r.paymentMethod}
                      </td>
                      <td className="py-4 px-6 text-right">
                        {r.type === 'receita' ? (
                          <button
                            onClick={() => setSelectedReceiptRecord(r)}
                            className="p-1.5 hover:bg-slate-100 text-blue-600 rounded-lg cursor-pointer inline-flex items-center gap-1 font-bold text-[10px]"
                            title="Gerar Recibo"
                          >
                            <FileText className="w-3.5 h-3.5" /> Recibo
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">Despesa</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredRecords.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">Nenhum lançamento financeiro localizado nesta congregação.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Reports (Balancete / DRE) Tab */}
      {activeTab === 'reports' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Revenues Column */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h4 className="text-sm font-extrabold text-green-700 uppercase tracking-wider pb-2 border-b border-slate-100">DRE: Receitas Operacionais (Entradas)</h4>
            <div className="divide-y divide-slate-100 text-xs">
              {revenueCategories.map(cat => {
                const total = getSumByCategory(cat, 'receita');
                return (
                  <div key={cat} className="py-3 flex justify-between items-center text-slate-700 font-medium">
                    <span>{cat}</span>
                    <span className="font-bold text-slate-900 font-mono">{formatBRL(total)}</span>
                  </div>
                );
              })}
              <div className="py-4 flex justify-between items-center text-green-800 font-extrabold text-sm border-t border-slate-200">
                <span>RECEITAS TOTAIS</span>
                <span className="font-mono">{formatBRL(totalRevenues)}</span>
              </div>
            </div>
          </div>

          {/* Expenses Column */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h4 className="text-sm font-extrabold text-red-700 uppercase tracking-wider pb-2 border-b border-slate-100">DRE: Despesas de Custeio (Saídas)</h4>
            <div className="divide-y divide-slate-100 text-xs">
              {expenseCategories.map(cat => {
                const total = getSumByCategory(cat, 'despesa');
                return (
                  <div key={cat} className="py-3 flex justify-between items-center text-slate-700 font-medium">
                    <span>{cat}</span>
                    <span className="font-bold text-slate-900 font-mono">{formatBRL(total)}</span>
                  </div>
                );
              })}
              <div className="py-4 flex justify-between items-center text-red-800 font-extrabold text-sm border-t border-slate-200">
                <span>DESPESAS TOTAIS</span>
                <span className="font-mono">{formatBRL(totalExpenses)}</span>
              </div>
            </div>
          </div>

          {/* Summary consolidation statement */}
          <div className="lg:col-span-2 bg-gradient-to-r from-blue-900 to-indigo-900 text-white rounded-2xl p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-base font-bold">Consolidação DRE - Resultados Finais</h4>
              <p className="text-xs text-blue-200 font-light">Balancete consolidado das contas da {activeChurch.name}</p>
            </div>
            <div className="text-right space-y-1 font-mono">
              <span className="text-xs text-blue-300 uppercase block tracking-wider">Resultado Líquido Exercício</span>
              <span className="text-xl md:text-2xl font-extrabold text-white">{formatBRL(localNetProfit)}</span>
              <p className="text-[10px] text-emerald-300 font-bold uppercase">
                {localNetProfit >= 0 ? '● Superávit Financeiro' : '● Déficit Financeiro'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Caixas e Contas Bancárias Tab */}
      {activeTab === 'accounts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {accounts.map(acc => (
            <div key={acc.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2.5 rounded-xl ${acc.type === 'caixa' ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-700'}`}>
                    {acc.type === 'caixa' ? <Wallet className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">{acc.name}</h5>
                    <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400">{acc.type === 'caixa' ? 'Caixa Físico' : 'Conta Bancária'}</span>
                  </div>
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full uppercase">
                  Ativo
                </span>
              </div>

              {acc.type === 'banco' && (
                <div className="text-[11px] text-slate-500 font-mono bg-slate-50 border border-slate-100 rounded-xl p-3">
                  <p className="font-semibold text-slate-700">{acc.bankName}</p>
                  <p>{acc.accountNumber}</p>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-slate-400 text-[11px] font-medium">Saldo em Caixa</span>
                <span className="text-base font-extrabold font-mono text-slate-800">{formatBRL(acc.balance)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal - Lançar Receita/Despesa */}
      {showRecordModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-2xl">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  {modalType === 'receita' ? 'Lançar Receita / Entrada' : 'Lançar Despesa / Saída'}
                </h4>
                <p className="text-[11px] text-slate-500">Fluxo financeiro da unidade {activeChurch.name}.</p>
              </div>
              <button onClick={() => setShowRecordModal(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRecord} className="p-5 space-y-4 text-xs">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Valor Lançamento (R$) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-mono text-base font-bold text-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Data de Competência *</label>
                  <input
                    type="date"
                    required
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Categoria Plano de Contas *</label>
                  <select
                    value={txCategory}
                    onChange={(e) => setTxCategory(e.target.value)}
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700"
                  >
                    {modalType === 'receita' ? (
                      <>
                        <option value="Dízimo">Dízimo Ordinário</option>
                        <option value="Oferta">Oferta de Culto</option>
                        <option value="Oferta Missionária">Oferta Missionária</option>
                        <option value="Oferta EBD">Oferta Escola Dominical</option>
                        <option value="Outras Receitas">Outras Receitas / Doações</option>
                      </>
                    ) : (
                      <>
                        <option value="Energia Elétrica">Energia Elétrica (Luz)</option>
                        <option value="Água e Saneamento">Água e Saneamento (Cedae)</option>
                        <option value="Aluguel de Imóvel">Aluguel de Imóvel</option>
                        <option value="Salários e Encargos">Prebenda Pastoral / Salários</option>
                        <option value="Missões e Ação Social">Missões / Ajuda Social</option>
                        <option value="Manutenção e Obras">Manutenção e Reformas</option>
                        <option value="Outras Despesas">Outras Despesas Gerais</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Conta / Caixa Afetada *</label>
                  <select
                    value={txAccountId}
                    onChange={(e) => setTxAccountId(e.target.value)}
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700"
                  >
                    {accounts.map(acc => (
                      <option key={acc.id} value={acc.id}>{acc.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Specific multi-relational member picker for tithes */}
              {modalType === 'receita' && txCategory === 'Dízimo' && (
                <div className="space-y-1 bg-blue-50/50 p-3 rounded-xl border border-blue-100">
                  <label className="font-bold text-blue-800 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 animate-pulse" /> Vincular Lançamento a Membro
                  </label>
                  <select
                    value={txMemberId}
                    onChange={(e) => setTxMemberId(e.target.value)}
                    className="w-full border border-slate-200 bg-white focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700"
                  >
                    <option value="">Doação Geral (Sem identificar)</option>
                    {localMembers.map(m => (
                      <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Meio de Pagamento *</label>
                  <select
                    value={txMethod}
                    onChange={(e) => setTxMethod(e.target.value as any)}
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700"
                  >
                    <option value="pix">PIX Digital</option>
                    <option value="dinheiro">Dinheiro Espécie</option>
                    <option value="transferência">Transferência / TED</option>
                    <option value="boleto">Boleto Cobrança</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Status Quitação *</label>
                  <select
                    value={txStatus}
                    onChange={(e) => setTxStatus(e.target.value as any)}
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700"
                  >
                    <option value="pago">Quitado / Pago</option>
                    <option value="pendente">Pendente / Agendado</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600">Histórico / Descrição Lançamento</label>
                <input
                  type="text"
                  value={txDescription}
                  onChange={(e) => setTxDescription(e.target.value)}
                  placeholder="Ex: Pagamento prebenda pastoral correspondente a Junho."
                  className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowRecordModal(false)}
                  className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Efetuar Lançamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal - Criar Caixa/Conta */}
      {showAccountModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-2xl">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Novo Caixa ou Conta</h4>
                <p className="text-[11px] text-slate-500">Crie caixas físicos ou canais bancários.</p>
              </div>
              <button onClick={() => setShowAccountModal(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAccount} className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Nome Amigável do Caixa / Conta *</label>
                <input
                  type="text"
                  required
                  value={accName}
                  onChange={(e) => setAccName(e.target.value)}
                  placeholder="Ex: Caixa Culto de Jovens"
                  className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Tipo de Recurso *</label>
                  <select
                    value={accType}
                    onChange={(e) => setAccType(e.target.value as any)}
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700"
                  >
                    <option value="caixa">Caixa Físico (Dinheiro local)</option>
                    <option value="banco">Conta de Banco (PIX/Cartão)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Saldo Inicial (R$)</label>
                  <input
                    type="number"
                    value={accBalance}
                    onChange={(e) => setAccBalance(e.target.value)}
                    placeholder="0.00"
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-mono"
                  />
                </div>
              </div>

              {accType === 'banco' && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Nome do Banco *</label>
                    <input
                      type="text"
                      required={accType === 'banco'}
                      value={accBank}
                      onChange={(e) => setAccBank(e.target.value)}
                      placeholder="Ex: Banco Itaú"
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Dados (Agência e Conta) *</label>
                    <input
                      type="text"
                      required={accType === 'banco'}
                      value={accNumber}
                      onChange={(e) => setAccNumber(e.target.value)}
                      placeholder="Ag: 123 C/C: 456-7"
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-mono"
                    />
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAccountModal(false)}
                  className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Criar Conta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal - Recibo de Doação / Dízimo */}
      {selectedReceiptRecord && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-slate-200 flex flex-col">
            
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5 uppercase font-mono">
                <FileText className="w-4 h-4 text-blue-600" /> Emissão de Recibo Oficial
              </span>
              <button onClick={() => setSelectedReceiptRecord(null)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Receipt details */}
            <div className="p-6 space-y-6 printable text-slate-800" id="receipt-printable">
              
              {/* Header */}
              <div className="text-center space-y-1 border-b border-dashed border-slate-300 pb-4">
                <h3 className="text-sm font-extrabold text-slate-950 uppercase">{activeChurch.name}</h3>
                <p className="text-[11px] font-bold text-slate-500">Recibo Financeiro {selectedReceiptRecord.receiptNumber}</p>
                <p className="text-[9px] text-slate-400">{activeChurch.address}</p>
              </div>

              {/* Receipt core contents */}
              <div className="space-y-4 text-xs leading-relaxed">
                <p>
                  Recebemos do(a) irmão(ã) <strong>
                    {selectedReceiptRecord.memberId 
                      ? (members.find(m => m.id === selectedReceiptRecord.memberId)?.name || 'Membro Identificado')
                      : 'Doador Contribuinte Voluntário'}
                  </strong>, a importância líquida de <strong>{formatBRL(selectedReceiptRecord.amount)}</strong>.
                </p>

                <p>
                  Referente a doação voluntária de <strong>{selectedReceiptRecord.category}</strong> destinada aos custos gerais de evangelismo, missões, pregação e manutenção geral do templo.
                </p>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between font-mono text-[10px]">
                  <span>Forma: {selectedReceiptRecord.paymentMethod.toUpperCase()}</span>
                  <span>Data: {new Date(selectedReceiptRecord.date + 'T00:00:00').toLocaleDateString('pt-BR')}</span>
                </div>
              </div>

              {/* Signatures and stamps */}
              <div className="pt-12 flex justify-between items-end text-center text-[10px] text-slate-500">
                <div className="w-44">
                  <div className="border-b border-slate-400 h-8"></div>
                  <p className="mt-1 font-bold text-slate-700">{currentUser.name}</p>
                  <p>Tesouraria Local</p>
                </div>

                <div className="w-24 h-24 border border-dashed border-slate-300 rounded flex items-center justify-center text-[8px] text-slate-400 uppercase text-center p-1 leading-normal">
                  Selo da Igreja / Matriz
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3 rounded-b-2xl">
              <button
                onClick={() => setSelectedReceiptRecord(null)}
                className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold cursor-pointer text-xs"
              >
                Fechar
              </button>
              <button
                onClick={() => {
                  window.print();
                  onLogAction('Emitiu Recibo', `Imprimiu recibo de dízimo/oferta no valor de ${formatBRL(selectedReceiptRecord.amount)}`);
                }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer text-xs"
              >
                <Printer className="w-4 h-4" /> Imprimir Recibo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
