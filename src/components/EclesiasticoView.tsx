import React, { useState } from 'react';
import { 
  FileText, 
  Award, 
  Contact, 
  Printer, 
  Users, 
  CheckCircle2, 
  X, 
  Bookmark, 
  Sparkles, 
  Stamp, 
  Lock 
} from 'lucide-react';
import { Member, User, Church } from '../types';

interface EclesiasticoViewProps {
  members: Member[];
  currentUser: User;
  activeChurch: Church;
  onLogAction: (action: string, details?: string) => void;
}

export default function EclesiasticoView({
  members,
  currentUser,
  activeChurch,
  onLogAction
}: EclesiasticoViewProps) {
  const [activeTab, setActiveTab] = useState<'letters' | 'credentials' | 'certificates'>('letters');

  // Selected entities for generator engines
  const [selectedLetterMemberId, setSelectedLetterMemberId] = useState('');
  const [letterType, setLetterType] = useState<'recomendacao' | 'transferencia' | 'mudanca'>('recomendacao');
  const [destinationChurch, setDestinationChurch] = useState('');
  const [generatedLetter, setGeneratedLetter] = useState<string | null>(null);

  // Credential target
  const [selectedCredentialMemberId, setSelectedCredentialMemberId] = useState('');

  // Certificate targets
  const [selectedCertificateMemberId, setSelectedCertificateMemberId] = useState('');
  const [certType, setCertType] = useState<'batismo' | 'apresentacao' | 'consagracao'>('batismo');
  const [pastorOfficiant, setPastorOfficiant] = useState('');
  const [generatedCertificate, setGeneratedCertificate] = useState<{
    memberName: string;
    type: string;
    date: string;
    pastor: string;
    verse: string;
  } | null>(null);

  const localMembers = members.filter(m => m.churchId === activeChurch.id);

  // Generate Letter Action
  const handleGenerateLetter = (e: React.FormEvent) => {
    e.preventDefault();
    const member = members.find(m => m.id === selectedLetterMemberId);
    if (!member) return;

    let text = '';
    if (letterType === 'recomendacao') {
      text = `Aos amados irmãos em Cristo Jesus,\n\nRecomendamos à comunhão de vossa igreja o(a) irmão(ã) ${member.name.toUpperCase()}, portador(a) do cargo ministerial de ${member.role.toUpperCase()}.\n\nO(a) mesmo(a) é membro fiel em nossa congregação, de boa conduta moral e espiritual, estando em plena comunhão e apto(a) a participar de todas as atividades e privilégios da comunidade cristã.\n\nRogamos as bênçãos do Altíssimo sobre sua vida e vosso ministério.\n\nDado e passado em ${new Date().toLocaleDateString('pt-BR')}.\n\nFraternalmente em Cristo,\n\n__________________________________\nMinistério Pastoral - ${activeChurch.name}`;
    } else if (letterType === 'transferencia') {
      text = `À amada Igreja ${destinationChurch || 'Igreja de Destino'},\n\nSaudações no Senhor!\n\nServimo-nos da presente para transferir à vossa zelosa congregação o(a) irmão(ã) ${member.name.toUpperCase()}, que até a presente data foi membro em nossa instituição.\n\nCertificamos que o(a) irmão(ã) goza de plena comunhão cristã, tendo sido uma bênção em nosso meio. Transferimo-lo(a) por sua própria solicitação, para que possa congregar livremente convosco.\n\nQue o Senhor continue a abençoá-lo(a) nessa nova caminhada.\n\nFraternalmente em Cristo,\n\n__________________________________\nSecretaria Geral - ${activeChurch.name}`;
    }

    setGeneratedLetter(text);
    onLogAction('Gerou Carta Eclesiástica', `Emitiu carta de ${letterType} para o membro ${member.name}`);
  };

  // Generate Certificate Action
  const handleGenerateCertificate = (e: React.FormEvent) => {
    e.preventDefault();
    const member = members.find(m => m.id === selectedCertificateMemberId);
    if (!member) return;

    let verse = '"Crê no Senhor Jesus Cristo e serás salvo, tu e a tua casa." - Atos 16:31';
    if (certType === 'batismo') {
      verse = '"Quem crer e for batizado será salvo; mas quem não crer será condenado." - Marcos 16:16';
    } else if (certType === 'consagracao') {
      verse = '"Antes que te formasse no ventre te conheci, e antes que saísses da madre te santifiquei; às nações te dei por profeta." - Jeremias 1:5';
    }

    setGeneratedCertificate({
      memberName: member.name,
      type: certType === 'batismo' ? 'Certificado de Batismo nas Águas' : certType === 'apresentacao' ? 'Certificado de Apresentação de Criança' : 'Certificado de Ordenação & Consagração',
      date: new Date().toLocaleDateString('pt-BR'),
      pastor: pastorOfficiant || 'Pastor Presidente',
      verse
    });

    onLogAction('Gerou Certificado', `Emitiu certificado de ${certType} para o membro ${member.name}`);
  };

  return (
    <div className="space-y-6" id="eclesiastico-view">
      
      {/* Tab select banner */}
      <div className="bg-white p-4 border border-slate-200 rounded-2xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-1 border border-slate-100 p-1 bg-slate-50 rounded-xl">
          <button
            onClick={() => setActiveTab('letters')}
            className={`text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-all flex items-center gap-1.5 ${
              activeTab === 'letters' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
            }`}
          >
            <FileText className="w-4 h-4" /> Cartas e Ofícios
          </button>
          <button
            onClick={() => setActiveTab('credentials')}
            className={`text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-all flex items-center gap-1.5 ${
              activeTab === 'credentials' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
            }`}
          >
            <Contact className="w-4 h-4" /> Credenciais de Obreiro
          </button>
          <button
            onClick={() => setActiveTab('certificates')}
            className={`text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-all flex items-center gap-1.5 ${
              activeTab === 'certificates' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
            }`}
          >
            <Award className="w-4 h-4" /> Certificados Oficiais
          </button>
        </div>

        <span className="text-[10px] bg-blue-50 text-blue-700 font-bold px-3 py-1 rounded-full uppercase font-mono tracking-wider">
          Módulo de Secretaria
        </span>
      </div>

      {/* Cartas e Ofícios Section */}
      {activeTab === 'letters' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Form generator */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Emissão de Cartas de Recomendação e Transferência</h3>
              <p className="text-xs text-slate-400">Gere ofícios e cartas oficiais em lote para envio a outras igrejas.</p>
            </div>

            <form onSubmit={handleGenerateLetter} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Selecione o Membro da Congregação *</label>
                <select
                  required
                  value={selectedLetterMemberId}
                  onChange={(e) => setSelectedLetterMemberId(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700 cursor-pointer"
                >
                  <option value="">Selecione o Membro...</option>
                  {localMembers.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Finalidade / Tipo da Carta *</label>
                  <select
                    value={letterType}
                    onChange={(e) => setLetterType(e.target.value as any)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700 cursor-pointer"
                  >
                    <option value="recomendacao">Recomendação Comunhão</option>
                    <option value="transferencia">Transferência de Membresia</option>
                  </select>
                </div>

                {letterType === 'transferencia' && (
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Igreja de Destino *</label>
                    <input
                      type="text"
                      required
                      value={destinationChurch}
                      onChange={(e) => setDestinationChurch(e.target.value)}
                      placeholder="Ex: Assembléia de Deus Sede"
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={!selectedLetterMemberId}
                className="w-full py-2.5 bg-blue-600 disabled:bg-slate-200 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md shadow-blue-600/10 cursor-pointer text-center"
              >
                Gerar Ofício Eclesiástico
              </button>
            </form>
          </div>

          {/* Letter Preview Frame */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            {generatedLetter ? (
              <div className="space-y-6">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 font-serif text-slate-800 text-xs leading-relaxed whitespace-pre-wrap max-h-[340px] overflow-y-auto printable" id="letter-printable">
                  {generatedLetter}
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => setGeneratedLetter(null)}
                    className="px-4 py-2 text-slate-500 font-bold hover:underline cursor-pointer text-xs"
                  >
                    Limpar
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer text-xs"
                  >
                    <Printer className="w-4 h-4" /> Imprimir Ofício
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 py-20 space-y-2">
                <FileText className="w-10 h-10 text-slate-300" />
                <p className="text-xs font-semibold">Nenhuma carta gerada.</p>
                <p className="text-[11px]">Configure o formulário ao lado e clique em Gerar.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Credenciais Ministeriais Section */}
      {activeTab === 'credentials' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Member picker for credential badge */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Emissor de Credenciais Eclesiásticas</h3>
              <p className="text-xs text-slate-400">Gere e imprima cartões de identificação ministerial (Diácono, Presbítero, Pastor, Missionária).</p>
            </div>

            <div className="space-y-1 text-xs">
              <label className="font-bold text-slate-600">Selecione o Membro do Ministério</label>
              <select
                value={selectedCredentialMemberId}
                onChange={(e) => setSelectedCredentialMemberId(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700 cursor-pointer"
              >
                <option value="">Selecione...</option>
                {localMembers.map(m => (
                  <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                ))}
              </select>
            </div>
          </div>

          {/* Badge Display Mockup */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center justify-center">
            {selectedCredentialMemberId ? (() => {
              const member = members.find(m => m.id === selectedCredentialMemberId);
              if (!member) return null;
              return (
                <div className="space-y-6 text-center">
                  
                  {/* Badge */}
                  <div className="w-[320px] h-[480px] bg-gradient-to-b from-blue-900 to-indigo-900 text-white rounded-2xl p-6 border-4 border-slate-800 shadow-2xl relative overflow-hidden flex flex-col justify-between text-left printable" id="credential-printable">
                    
                    {/* Top logo & Church info */}
                    <div className="text-center pb-3 border-b border-white/20">
                      <span className="text-[9px] font-extrabold uppercase text-blue-200 tracking-widest block">CONREÇÃO LOCAL</span>
                      <h4 className="text-xs font-bold truncate">{activeChurch.name}</h4>
                    </div>

                    {/* Middle photo placeholder and details */}
                    <div className="flex flex-col items-center my-4 space-y-3">
                      <div className="w-24 h-32 bg-slate-100 border-2 border-white rounded-xl flex items-center justify-center overflow-hidden">
                        {member.photo ? (
                          <img src={member.photo} alt={member.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <Contact className="w-12 h-12 text-slate-400" />
                        )}
                      </div>
                      <div className="text-center space-y-1">
                        <h3 className="text-sm font-extrabold text-white tracking-tight uppercase truncate w-[240px]">{member.name}</h3>
                        <span className="text-[11px] font-mono tracking-widest bg-yellow-500 text-slate-950 font-bold px-3 py-0.5 rounded-full uppercase inline-block">
                          {member.role}
                        </span>
                      </div>
                    </div>

                    {/* Footer barcode and validity */}
                    <div className="border-t border-white/20 pt-3 text-[10px] space-y-2 font-sans font-medium text-slate-200">
                      <div className="grid grid-cols-2">
                        <span>Admissão: {member.baptismDate ? new Date(member.baptismDate + 'T00:00:00').toLocaleDateString('pt-BR') : 'Vigente'}</span>
                        <span className="text-right">Registro: #{member.id.toUpperCase().slice(-5)}</span>
                      </div>
                      <div className="text-center pt-2 font-mono text-[9px] text-slate-300">
                        VALORES CRISTÃOS • ECLÉSIA
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => window.print()}
                    className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer mx-auto shadow-md"
                  >
                    <Printer className="w-4 h-4" /> Imprimir Credencial
                  </button>
                </div>
              );
            })() : (
              <div className="flex flex-col items-center justify-center text-center text-slate-400 py-16 space-y-2">
                <Contact className="w-10 h-10 text-slate-300" />
                <p className="text-xs font-semibold">Credencial de Obreiro</p>
                <p className="text-[11px]">Selecione um obreiro acima para visualizar.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Certificados Oficiais Section */}
      {activeTab === 'certificates' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Certificate Parameters Form */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Emissor de Certificados e Diplomas</h3>
              <p className="text-xs text-slate-400">Gere certificados decorativos de Batismo e Apresentação de Crianças.</p>
            </div>

            <form onSubmit={handleGenerateCertificate} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Selecione o Candidato *</label>
                <select
                  required
                  value={selectedCertificateMemberId}
                  onChange={(e) => setSelectedCertificateMemberId(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700 cursor-pointer"
                >
                  <option value="">Selecione...</option>
                  {localMembers.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Tipo de Certificado *</label>
                  <select
                    value={certType}
                    onChange={(e) => setCertType(e.target.value as any)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700 cursor-pointer"
                  >
                    <option value="batismo">Certificado de Batismo</option>
                    <option value="apresentacao">Apresentação de Criança</option>
                    <option value="consagracao">Consagração Ministerial</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Pastor Celebrante / Oficiante *</label>
                  <input
                    type="text"
                    required
                    value={pastorOfficiant}
                    onChange={(e) => setPastorOfficiant(e.target.value)}
                    placeholder="Ex: Pr. Gustavo de Souza"
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!selectedCertificateMemberId}
                className="w-full py-2.5 bg-blue-600 disabled:bg-slate-200 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md cursor-pointer text-center"
              >
                Gerar Certificado Decorado
              </button>
            </form>
          </div>

          {/* Certificate sheet Preview */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            {generatedCertificate ? (
              <div className="space-y-6">
                
                {/* Certificate Frame */}
                <div className="border-[12px] border-amber-900 bg-amber-50/20 p-8 rounded-xl text-center space-y-6 relative printable" id="certificate-printable">
                  <div className="absolute top-2 left-2 right-2 bottom-2 border border-dashed border-amber-900/30 rounded"></div>
                  
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-amber-800 tracking-widest block uppercase font-serif">Certificado Solene</span>
                    <h3 className="text-lg font-serif font-extrabold text-amber-950 uppercase">{generatedCertificate.type}</h3>
                  </div>

                  <p className="text-xs italic text-slate-700 max-w-[340px] mx-auto leading-relaxed">
                    Certificamos para os devidos fins que o(a) amado(a) irmão(ã) <strong className="text-slate-900 font-extrabold uppercase block my-1 text-sm font-sans">{generatedCertificate.memberName}</strong> professou publicamente sua fé em Nosso Senhor Jesus Cristo, tendo sido submetido(a) a esta ordenança.
                  </p>

                  <div className="space-y-3.5">
                    <p className="text-[11px] font-semibold text-amber-900">{generatedCertificate.verse}</p>
                    <p className="text-[10px] text-slate-400">Cidade da Sede Local, em {generatedCertificate.date}</p>
                  </div>

                  <div className="pt-6 flex justify-around items-center text-[10px] text-slate-500">
                    <div>
                      <div className="border-b border-slate-400 w-36 h-4"></div>
                      <p className="mt-1 font-bold">{generatedCertificate.pastor}</p>
                      <p>Pastor Oficiante</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => setGeneratedCertificate(null)}
                    className="px-4 py-2 text-slate-500 font-bold hover:underline cursor-pointer text-xs"
                  >
                    Limpar
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer text-xs"
                  >
                    <Printer className="w-4 h-4" /> Imprimir Certificado
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 py-20 space-y-2">
                <Award className="w-10 h-10 text-slate-300" />
                <p className="text-xs font-semibold">Certificado Decorado</p>
                <p className="text-[11px]">Selecione as variáveis e clique em Gerar.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
