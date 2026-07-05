import React, { useState, useMemo } from 'react';
import { 
  Sparkles, 
  Check, 
  Calculator, 
  ChevronDown, 
  ChevronUp, 
  ShieldCheck, 
  HelpCircle, 
  ArrowRight, 
  Lock, 
  Smartphone, 
  Percent, 
  CheckCircle2, 
  Building, 
  User, 
  Mail, 
  Key, 
  Info
} from 'lucide-react';
import { Church, User as UserType, UserPermissions } from '../types';

interface PlanosPrecosViewProps {
  onRegisterTrial: (data: {
    churchName: string;
    responsibleName: string;
    whatsapp: string;
    email: string;
  }) => void;
  onLogAction: (action: string, details?: string) => void;
}

// Module definition with identifier, human-readable name, price, and description
interface SystemModule {
  id: string;
  name: string;
  price: number;
  description: string;
}

const OPTIONAL_MODULES: SystemModule[] = [
  { id: 'financeiro', name: 'Financeiro Integrado', price: 20, description: 'Fluxo de caixa, relatórios, conciliação bancária' },
  { id: 'ebd', name: 'Escola Bíblica (EBD)', price: 15, description: 'Gestão de turmas, alunos, frequências e lições' },
  { id: 'patrimonio', name: 'Patrimônio', price: 15, description: 'Cadastro, baixa e controle físico de bens' },
  { id: 'almoxarifado', name: 'Almoxarifado', price: 10, description: 'Entrada e saída de materiais de consumo' },
  { id: 'gestao_eclesiastica', name: 'Gestão Eclesiástica', price: 15, description: 'Controle de membros, cargos, batismos e cartas' },
  { id: 'whatsapp', name: 'WhatsApp Integrado', price: 25, description: 'Envio de convites, alertas e mensagens em lote' },
  { id: 'pix', name: 'PIX Integrado', price: 15, description: 'Recebimento de dízimos/ofertas com baixa automática' },
  { id: 'portal', name: 'Portal da Convenção', price: 20, description: 'Integração regional e submissão de relatórios' },
  { id: 'agenda', name: 'Agenda Pastoral', price: 10, description: 'Compromissos, visitas agendadas e relatórios' },
  { id: 'eventos', name: 'Eventos e Inscrições', price: 10, description: 'Páginas de inscrição, controle de presença e lotes' },
  { id: 'secretaria', name: 'Secretaria', price: 10, description: 'Emissão de certificados, atas e livros oficiais' },
  { id: 'escalas', name: 'Escalas de Trabalho', price: 10, description: 'Escalamento de voluntários, obreiros e músicos' },
  { id: 'crm_visitantes', name: 'CRM de Visitantes', price: 15, description: 'Acompanhamento pós-visita e funil de integração' },
  { id: 'inventario', name: 'Inventário Físico', price: 10, description: 'Auditorias periódicas e QR Code de patrimônio' }
];

const FAQ_ITEMS = [
  {
    question: "Como funciona o teste grátis?",
    answer: "Você pode experimentar todos os recursos do Gestor Eclésia gratuitamente por 10 dias. Não há limitação de funções, permitindo que você conheça de perto todas as ferramentas que auxiliam a sua igreja."
  },
  {
    question: "Precisa de cartão de crédito para testar?",
    answer: "Não! Você pode começar seu teste imediatamente sem digitar dados de pagamento ou cartão de crédito. Caso decida continuar ao fim dos 10 dias, poderá escolher o plano que melhor se adapta à sua igreja."
  },
  {
    question: "Posso cancelar a qualquer momento?",
    answer: "Sim! Não há contratos de fidelidade de longo prazo. Se você estiver no plano mensal, pode cancelar sua assinatura quando desejar, sem multas ou taxas adicionais."
  },
  {
    question: "Posso mudar de plano depois?",
    answer: "Com certeza! Conforme sua igreja cresce ou novas demandas surgem, você pode aumentar ou diminuir a quantidade de membros do plano base, assim como adicionar ou remover módulos adicionais a qualquer momento."
  },
  {
    question: "Como funciona o suporte técnico?",
    answer: "Nosso suporte está disponível via WhatsApp e e-mail. Para planos acima de 100 membros, oferecemos suporte prioritário para ajudar na configuração inicial, importação de membros e treinamento da equipe."
  },
  {
    question: "Os dados da minha igreja ficam seguros?",
    answer: "Sua segurança é nossa prioridade máxima. Todos os dados são criptografados em trânsito e em repouso. Realizamos backups automáticos diários em servidores de alta confiabilidade para garantir que suas informações estejam sempre protegidas."
  }
];

export default function PlanosPrecosView({ onRegisterTrial, onLogAction }: PlanosPrecosViewProps) {
  // Calculator States
  const [memberCount, setMemberCount] = useState<number>(150);
  const [selectedModules, setSelectedModules] = useState<string[]>([
    'financeiro', 'ebd', 'patrimonio', 'whatsapp'
  ]);
  const [isAnnual, setIsAnnual] = useState<boolean>(false);

  // FAQ States (Expanded indexes)
  const [expandedFaq, setExpandedFaq] = useState<number[]>([]);

  // Registration Modal State
  const [isRegisterOpen, setIsRegisterOpen] = useState<boolean>(false);
  const [churchName, setChurchName] = useState<string>('');
  const [responsibleName, setResponsibleName] = useState<string>('');
  const [whatsapp, setWhatsapp] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [registerSuccess, setRegisterSuccess] = useState<boolean>(false);

  // Toggle FAQ expanded
  const toggleFaq = (index: number) => {
    setExpandedFaq(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  // Calculate Base Plan Price
  const basePlanPrice = useMemo(() => {
    if (memberCount <= 100) return 69.90;
    if (memberCount <= 300) return 99.90;
    if (memberCount <= 700) return 149.90;
    if (memberCount <= 1500) return 199.90;
    return null; // Custom / On Consultation
  }, [memberCount]);

  // Calculate Modules Price
  const modulesPrice = useMemo(() => {
    return selectedModules.reduce((sum, modId) => {
      const targetMod = OPTIONAL_MODULES.find(m => m.id === modId);
      return sum + (targetMod ? targetMod.price : 0);
    }, 0);
  }, [selectedModules]);

  // Compute Monthly Total
  const monthlyTotal = useMemo(() => {
    if (basePlanPrice === null) return null;
    return basePlanPrice + modulesPrice;
  }, [basePlanPrice, modulesPrice]);

  // Calculate Discount for Annual Payment (standard 15% discount or approx. 2 months free)
  const annualTotal = useMemo(() => {
    if (monthlyTotal === null) return null;
    return (monthlyTotal * 12) * 0.85; // 15% discount
  }, [monthlyTotal]);

  const annualSavings = useMemo(() => {
    if (monthlyTotal === null) return null;
    return (monthlyTotal * 12) - (annualTotal || 0);
  }, [monthlyTotal, annualTotal]);

  const toggleModule = (id: string) => {
    setSelectedModules(prev => 
      prev.includes(id) ? prev.filter(modId => modId !== id) : [...prev, id]
    );
  };

  const handleOpenRegister = () => {
    onLogAction('Visualizou Cadastro Trial', 'Abriu modal de cadastro de teste grátis');
    setIsRegisterOpen(true);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!churchName || !responsibleName || !whatsapp || !email || !password) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    setRegisterSuccess(true);
    setTimeout(() => {
      onRegisterTrial({
        churchName: churchName.trim(),
        responsibleName: responsibleName.trim(),
        whatsapp: whatsapp.trim(),
        email: email.trim()
      });
      setIsRegisterOpen(false);
      setRegisterSuccess(false);
      // reset fields
      setChurchName('');
      setResponsibleName('');
      setWhatsapp('');
      setEmail('');
      setPassword('');
    }, 1500);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 py-4 pb-16" id="planos-precos-view">
      
      {/* 1. Header Hero with FREE TRIAL HIGHLIGHT */}
      <div className="bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-8 md:p-12 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none hidden lg:block">
          <Sparkles className="w-64 h-64 text-blue-400 animate-pulse" />
        </div>
        
        {/* Top Trial Badge Alert */}
        <div className="flex flex-wrap items-center gap-3 bg-blue-500/10 border border-blue-400/25 rounded-2xl p-4 mb-8 md:max-w-3xl">
          <span className="bg-blue-500 text-white font-bold text-[11px] px-2.5 py-1 rounded-full uppercase tracking-wider animate-pulse flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 inline" /> Promoção
          </span>
          <div className="text-xs md:text-sm text-blue-200 flex flex-wrap gap-x-4 gap-y-1 font-medium">
            <span>⚡ Teste grátis por 10 dias</span>
            <span>• 💳 Sem cartão de crédito</span>
            <span>• 🚀 Ativação imediata</span>
            <span>• 📦 Todos os módulos</span>
          </div>
        </div>

        <div className="max-w-3xl space-y-6 relative z-10">
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Planos sob medida para o crescimento da sua igreja
          </h1>
          <p className="text-slate-300 text-base md:text-lg font-light leading-relaxed">
            Descubra uma gestão eclesiástica inteligente, sem burocracias. Escolha o número de membros, selecione os módulos que deseja usar e pague apenas pelo que precisar.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={handleOpenRegister}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl text-sm transition-all shadow-lg hover:shadow-blue-600/30 flex items-center gap-2 cursor-pointer group"
              id="btn-start-trial-hero"
            >
              <span>Começar Teste Grátis</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <a 
              href="#calculadora" 
              className="px-8 py-4 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-white font-semibold rounded-2xl text-sm transition-all flex items-center gap-2 cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              <span>Calcular Mensalidade</span>
            </a>
          </div>
        </div>
      </div>

      {/* 2. PLANS OVERVIEW CARDS (LITERAL VALUES) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: "Até 100 Membros", price: "R$ 69,90", desc: "Perfeito para congregações locais e igrejas em início." },
          { title: "Até 300 Membros", price: "R$ 99,90", desc: "Ideal para igrejas em expansão e consolidando departamentos." },
          { title: "Até 700 Membros", price: "R$ 149,90", desc: "Completo para igrejas médias com múltiplos ministérios." },
          { title: "Até 1.500 Membros", price: "R$ 199,90", desc: "Robustez para igrejas de grande porte e unidades integradas." }
        ].map((p, idx) => (
          <div key={idx} className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col justify-between hover:shadow-xl transition-shadow relative overflow-hidden group">
            {idx === 1 && (
              <span className="absolute top-3 right-3 bg-indigo-50 text-indigo-700 font-bold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-indigo-200">
                Mais Popular
              </span>
            )}
            <div className="space-y-4">
              <h3 className="text-slate-900 font-bold text-base">{p.title}</h3>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl md:text-3xl font-extrabold text-slate-900">{p.price}</span>
                <span className="text-slate-400 text-xs font-medium">/mês</span>
              </div>
              <p className="text-slate-500 text-xs leading-relaxed">{p.desc}</p>
            </div>
            <div className="border-t border-slate-100 mt-6 pt-4 space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Check className="w-4 h-4 text-green-500 shrink-0" />
                <span>Membros Ilimitados em Trial</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Check className="w-4 h-4 text-green-500 shrink-0" />
                <span>Multi-Igrejas & Unidades</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 3. CALCULADORA DE INVESTIMENTO INTERATIVA */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-10" id="calculadora">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div className="space-y-1">
            <h2 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-2">
              <Calculator className="w-6 h-6 text-blue-600" />
              Calculadora de Investimento Inteligente
            </h2>
            <p className="text-slate-500 text-sm">
              Arraste o slider de membros e ative os módulos para ver o preço exato da mensalidade.
            </p>
          </div>

          {/* Monthly / Annual Toggle Switch */}
          <div className="bg-slate-100 p-1.5 rounded-xl flex items-center self-start md:self-center">
            <button
              onClick={() => setIsAnnual(false)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${!isAnnual ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Mensal
            </button>
            <button
              onClick={() => setIsAnnual(true)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${isAnnual ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              <span>Anual</span>
              <span className="bg-green-500 text-white font-bold text-[9px] px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                -15%
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12">
          
          {/* Left Block: Sliders & Checkboxes */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* Member Count Selector */}
            <div className="space-y-4 bg-slate-50/50 p-5 rounded-2xl border border-slate-100">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold text-slate-800">Quantidade de Membros</label>
                <div className="bg-white border border-slate-200 rounded-lg px-3 py-1 text-slate-900 font-extrabold text-sm shadow-sm font-mono">
                  {memberCount >= 5000 ? "Acima de 5.000 membros" : `${memberCount} membros`}
                </div>
              </div>
              <input
                type="range"
                min="10"
                max="5000"
                step="10"
                value={memberCount}
                onChange={(e) => setMemberCount(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-semibold font-mono">
                <span>10 MEMBROS</span>
                <span>1.000</span>
                <span>2.500</span>
                <span>5.000 MEMBROS</span>
              </div>
            </div>

            {/* Modules Checkbox Selection Grid */}
            <div className="space-y-4">
              <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider">
                Selecione os Módulos Opcionais
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {OPTIONAL_MODULES.map(mod => {
                  const isChecked = selectedModules.includes(mod.id);
                  return (
                    <div 
                      key={mod.id}
                      onClick={() => toggleModule(mod.id)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex gap-3 select-none ${
                        isChecked 
                          ? 'bg-blue-50/40 border-blue-200 shadow-sm' 
                          : 'bg-white border-slate-200/80 hover:bg-slate-50/60'
                      }`}
                    >
                      <input 
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}} // handled by parent click
                        className="w-4.5 h-4.5 rounded text-blue-600 border-slate-300 focus:ring-blue-500 mt-0.5 pointer-events-none"
                      />
                      <div className="space-y-1">
                        <div className="flex justify-between gap-2">
                          <span className="text-xs font-bold text-slate-800">{mod.name}</span>
                          <span className="text-[11px] font-mono font-extrabold text-blue-700 whitespace-nowrap">
                            + R$ {mod.price.toFixed(2)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-normal font-light">
                          {mod.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Right Block: Live Price Calculations Output */}
          <div className="lg:col-span-5">
            <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 space-y-6 sticky top-6 shadow-xl border border-slate-850">
              <h3 className="text-base font-bold text-slate-200 border-b border-slate-800 pb-4">
                Resumo da Assinatura
              </h3>
              
              {basePlanPrice !== null ? (
                <div className="space-y-4 divide-y divide-slate-800">
                  
                  {/* Monthly Calculations Breakdown */}
                  <div className="space-y-3 pt-1">
                    <div className="flex justify-between text-xs text-slate-300">
                      <span>Plano Base ({memberCount} membros)</span>
                      <span className="font-mono font-bold">R$ {basePlanPrice.toFixed(2)}/mês</span>
                    </div>

                    <div className="flex justify-between text-xs text-slate-300">
                      <span>Módulos Adicionais ({selectedModules.length} selecionados)</span>
                      <span className="font-mono font-bold">R$ {modulesPrice.toFixed(2)}/mês</span>
                    </div>

                    {selectedModules.length > 0 && (
                      <div className="bg-slate-950/40 rounded-xl p-3 text-[10px] text-slate-400 space-y-1.5 border border-slate-800/40">
                        {selectedModules.map(modId => {
                          const mod = OPTIONAL_MODULES.find(m => m.id === modId);
                          return mod ? (
                            <div key={modId} className="flex justify-between">
                              <span className="truncate">• {mod.name}</span>
                              <span className="font-mono font-bold">R$ {mod.price.toFixed(2)}</span>
                            </div>
                          ) : null;
                        })}
                      </div>
                    )}
                  </div>

                  {/* Pricing Output */}
                  <div className="pt-4 space-y-3">
                    
                    {/* Monthly vs Annual Display */}
                    {!isAnnual ? (
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Mensal</span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl md:text-4xl font-black text-white">
                            R$ {monthlyTotal?.toFixed(2)}
                          </span>
                          <span className="text-slate-400 text-xs font-medium">/mês</span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <span className="text-[10px] text-green-400 uppercase font-bold tracking-wider">Total com Desconto Anual</span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl md:text-4xl font-black text-green-400">
                            R$ {(annualTotal ? (annualTotal / 12) : 0).toFixed(2)}
                          </span>
                          <span className="text-slate-400 text-xs font-medium">/mês equivalente</span>
                        </div>
                        <div className="text-[11px] text-slate-300">
                          Valor total anual: <span className="font-mono font-bold text-white">R$ {annualTotal?.toFixed(2)}/ano</span>
                        </div>
                      </div>
                    )}

                    {/* Annual Savings Alert */}
                    {annualSavings !== null && (
                      <div className="bg-green-500/10 border border-green-500/20 text-green-300 rounded-xl p-3.5 text-xs flex gap-2 items-start">
                        <Percent className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-white">Economize R$ {annualSavings.toFixed(2)} por ano</p>
                          <p className="font-light text-[11px] text-green-200">Equivalente a receber quase 2 meses de licença inteiramente grátis.</p>
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Actions Buttons */}
                  <div className="pt-4 space-y-3">
                    <button
                      onClick={() => {
                        onLogAction('Simulou Assinatura', `Licenciando com ${memberCount} membros e ${selectedModules.length} módulos. Valor: R$ ${monthlyTotal?.toFixed(2)}`);
                        alert('Parabéns pela excelente escolha! O sistema está pronto para faturamento via boleto, cartão de crédito ou PIX. Fale conosco pelo suporte para concluir a ativação comercial.');
                      }}
                      className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl text-xs transition-colors shadow-lg hover:shadow-blue-600/20 flex items-center justify-center gap-2 cursor-pointer"
                      id="btn-licence-now"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Licenciar minha igreja agora</span>
                    </button>

                    <button
                      onClick={handleOpenRegister}
                      className="w-full py-3.5 bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white border border-slate-700/80 font-bold rounded-2xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                      id="btn-trial-secondary"
                    >
                      <span>Experimentar grátis por 10 dias</span>
                    </button>
                  </div>

                  <p className="text-[10px] text-slate-400 text-center pt-2 font-light">
                    🔒 Pagamento 100% seguro. Criptografia SSL de 256 bits.
                  </p>

                </div>
              ) : (
                <div className="space-y-4 py-6 text-center">
                  <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-400/20 text-indigo-400 rounded-full flex items-center justify-center mx-auto">
                    <Info className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-white">Preço sob consulta (Enterprise)</h4>
                  <p className="text-slate-400 text-xs font-light leading-relaxed">
                    Para igrejas com mais de 5.000 membros, oferecemos suporte VIP para migração de banco de dados, múltiplos administradores e servidor dedicado.
                  </p>
                  <button
                    onClick={() => {
                      onLogAction('Solicitou Proposta Enterprise', 'Clicou em sob consulta acima de 5000 membros');
                      alert('Solicitação de proposta comercial enviada! Um de nossos consultores entrará em contato via WhatsApp/Email nas próximas horas.');
                    }}
                    className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Falar com especialista</span>
                  </button>
                </div>
              )}

            </div>
          </div>

        </div>
      </div>

      {/* 4. FAQ SECTION WITH ACCOUDION DROPDOWNS */}
      <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 md:p-10 space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <HelpCircle className="w-8 h-8 text-indigo-600 mx-auto" />
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-900">Perguntas Frequentes (FAQ)</h2>
          <p className="text-slate-500 text-xs">
            Ainda tem dúvidas? Aqui estão as respostas para os principais questionamentos sobre o Eclésia SaaS.
          </p>
        </div>

        <div className="max-w-3xl mx-auto divide-y divide-slate-200 border-t border-b border-slate-200">
          {FAQ_ITEMS.map((item, index) => {
            const isExpanded = expandedFaq.includes(index);
            return (
              <div key={index} className="py-4">
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full flex justify-between items-center text-left py-2 font-bold text-slate-800 text-sm hover:text-blue-600 transition-colors focus:outline-none cursor-pointer"
                >
                  <span>{item.question}</span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </button>
                {isExpanded && (
                  <p className="mt-2 text-slate-500 text-xs leading-relaxed font-light pl-1 animate-fade-in">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. TRIAL REGISTRATION MODAL */}
      {isRegisterOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 overflow-hidden relative">
            
            {registerSuccess ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-16 h-16 bg-green-50 text-green-600 border border-green-200 rounded-full flex items-center justify-center mx-auto animate-bounce">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-lg font-black text-slate-900">Igreja Criada com Sucesso!</h3>
                <p className="text-slate-500 text-xs max-w-xs mx-auto">
                  Aguarde enquanto preparamos seu ambiente em modo Trial de 10 dias com todos os recursos habilitados...
                </p>
              </div>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="text-center space-y-1 pb-2">
                  <div className="p-2 bg-blue-50 border border-blue-200 text-blue-600 rounded-2xl w-10 h-10 flex items-center justify-center mx-auto mb-2">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">Ative seu Teste Grátis de 10 dias</h3>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Comece agora mesmo a gerenciar sua igreja sem necessidade de cartão de crédito.
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Nome da Igreja *
                    </label>
                    <div className="relative">
                      <Building className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        required
                        placeholder="Ex: Igreja Evangélica Betel"
                        value={churchName}
                        onChange={(e) => setChurchName(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Nome do Responsável *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        required
                        placeholder="Nome e sobrenome"
                        value={responsibleName}
                        onChange={(e) => setResponsibleName(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      WhatsApp do Responsável *
                    </label>
                    <div className="relative">
                      <Smartphone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        required
                        placeholder="(DDD) 99999-9999"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      E-mail de Acesso *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="email"
                        required
                        placeholder="seuemail@exemplo.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Senha de Acesso *
                    </label>
                    <div className="relative">
                      <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="password"
                        required
                        placeholder="Mínimo 6 caracteres"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsRegisterOpen(false)}
                    className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Voltar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Ativar Conta
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
