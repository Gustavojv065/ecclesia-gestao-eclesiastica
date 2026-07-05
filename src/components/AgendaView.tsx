import React, { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Plus, 
  Send, 
  MessageSquare, 
  Smartphone, 
  CheckCircle, 
  X,
  Play,
  Share2,
  Bell
} from 'lucide-react';
import { ChurchEvent, Member, User, Church } from '../types';

interface AgendaViewProps {
  events: ChurchEvent[];
  members: Member[];
  currentUser: User;
  activeChurch: Church;
  onAddEvent: (ev: ChurchEvent) => void;
  onLogAction: (action: string, details?: string) => void;
}

export default function AgendaView({
  events,
  members,
  currentUser,
  activeChurch,
  onAddEvent,
  onLogAction
}: AgendaViewProps) {
  // Tabs: 'agenda' (Calendário) | 'comunicados' (WhatsApp em Massa)
  const [activeTab, setActiveTab] = useState<'agenda' | 'comunicados'>('agenda');

  // Modal State - Event
  const [showEventModal, setShowEventModal] = useState(false);

  // Form states - Event
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Culto de Doutrina');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('19:00');
  const [location, setLocation] = useState('Templo Sede');
  const [description, setDescription] = useState('');

  // Form states - WhatsApp Broadcast
  const [targetGroup, setTargetGroup] = useState<'all' | 'pastors' | 'youth' | 'ebd'>('all');
  const [message, setMessage] = useState('');
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [broadcastProgress, setBroadcastProgress] = useState(0);
  const [broadcastSuccessCount, setBroadcastSuccessCount] = useState(0);

  // Filter events for current church
  const localEvents = events.filter(ev => ev.churchId === activeChurch.id);
  const localMembers = members.filter(m => m.churchId === activeChurch.id);

  // Handle Event submission
  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date || !time) return;

    const newEv: ChurchEvent = {
      id: 'ev-' + Date.now(),
      churchId: activeChurch.id,
      title: title.trim(),
      category,
      date,
      time,
      location: location.trim(),
      description: description.trim() || undefined
    };

    onAddEvent(newEv);
    onLogAction('Agendou Evento', `Criou evento "${newEv.title}" para ${newEv.date} às ${newEv.time}`);
    setShowEventModal(false);

    // Reset fields
    setTitle('');
    setDescription('');
  };

  // Simulate bulk WhatsApp broadcast transmission
  const handleStartBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    // Filter recipients based on selection
    let recipients = localMembers;
    if (targetGroup === 'pastors') {
      recipients = localMembers.filter(m => m.role.toLowerCase() === 'pastor' || m.role.toLowerCase() === 'diácono' || m.role.toLowerCase() === 'presbítero');
    } else if (targetGroup === 'youth') {
      recipients = localMembers.filter(m => m.role.toLowerCase() === 'membro'); // Simulated subset
    }

    if (recipients.length === 0) {
      alert('Nenhum destinatário encontrado para o grupo selecionado!');
      return;
    }

    setIsBroadcasting(true);
    setBroadcastProgress(0);
    setBroadcastSuccessCount(0);

    let progress = 0;
    const total = recipients.length;

    const interval = setInterval(() => {
      progress += 1;
      const percent = Math.round((progress / total) * 100);
      setBroadcastProgress(percent);
      setBroadcastSuccessCount(progress);

      if (progress >= total) {
        clearInterval(interval);
        setTimeout(() => {
          setIsBroadcasting(false);
          onLogAction('Envio de WhatsApp em Massa', `Disparou comunicado via WhatsApp para ${total} contatos do grupo [${targetGroup}]`);
          alert(`Disparo realizado com sucesso! ${total} mensagens foram enviadas.`);
          setMessage('');
        }, 500);
      }
    }, 150); // fast simulation
  };

  return (
    <div className="space-y-6" id="agenda-view">
      
      {/* Tab selection */}
      <div className="bg-white p-4 border border-slate-200 rounded-2xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-1 border border-slate-100 p-1 bg-slate-50 rounded-xl">
          <button
            onClick={() => setActiveTab('agenda')}
            className={`text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-all flex items-center gap-1.5 ${
              activeTab === 'agenda' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
            }`}
          >
            <Calendar className="w-4 h-4" /> Agenda e Escalas
          </button>
          <button
            onClick={() => setActiveTab('comunicados')}
            className={`text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-all flex items-center gap-1.5 ${
              activeTab === 'comunicados' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
            }`}
          >
            <Smartphone className="w-4 h-4" /> Comunicação WhatsApp em Massa
          </button>
        </div>

        {activeTab === 'agenda' && currentUser.permissions.agenda.create && (
          <button
            onClick={() => setShowEventModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/10 flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            id="btn-add-event"
          >
            <Plus className="w-4 h-4" /> Agendar Evento
          </button>
        )}
      </div>

      {/* Agenda & Escalas Tab */}
      {activeTab === 'agenda' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Upcoming Events Grid (2 columns) */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900">Programações Próximas</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {localEvents.map(ev => (
                <div key={ev.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 hover:shadow-md transition-shadow">
                  
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] bg-blue-50 border border-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full font-bold">
                      {ev.category}
                    </span>
                    <span className="text-[10px] font-mono font-bold text-slate-500">
                      {new Date(ev.date + 'T00:00:00').toLocaleDateString('pt-BR')}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="text-sm font-bold text-slate-900 leading-snug">{ev.title}</h4>
                    {ev.description && (
                      <p className="text-xs text-slate-500 line-clamp-2">{ev.description}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500 pt-3 border-t border-slate-50">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Clock className="w-3.5 h-3.5 text-slate-400" /> {ev.time}h
                    </span>
                    <span className="flex items-center gap-1.5 font-medium truncate">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" /> {ev.location}
                    </span>
                  </div>
                </div>
              ))}
              {localEvents.length === 0 && (
                <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-400 text-xs col-span-2">
                  Nenhum evento registrado nesta agenda.
                </div>
              )}
            </div>
          </div>

          {/* Scale Summary info / Notice board */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 h-fit">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Escalas e Avisos Local</h4>
              <p className="text-[11px] text-slate-400">Avisos e informativos rápidos da secretaria</p>
            </div>

            <div className="space-y-3.5 text-xs text-slate-600">
              <div className="bg-blue-50/50 p-3.5 border border-blue-100 rounded-xl space-y-2">
                <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded uppercase block w-fit">Aviso</span>
                <p className="font-bold text-slate-900">Ensaios do Ministério de Louvor</p>
                <p>Todos os sábados às 17:00hs no templo. Favor não faltar.</p>
              </div>

              <div className="bg-emerald-50/50 p-3.5 border border-emerald-100 rounded-xl space-y-2">
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded uppercase block w-fit">Escala</span>
                <p className="font-bold text-slate-900">Portaria & Recepção de Domingo</p>
                <p>Obreiros escalados: Irmão Carlos e Irmã Eunice.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp Broadcast Communication Tab */}
      {activeTab === 'comunicados' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Form Composer */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
            <div>
              <h3 className="text-sm font-extrabold text-slate-950">Disparo de Comunicado em Massa</h3>
              <p className="text-xs text-slate-400">Envie circulares, escalas, e avisos urgentes diretamente para o celular dos membros via canais de WhatsApp.</p>
            </div>

            <form onSubmit={handleStartBroadcast} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Grupo de Destinatários *</label>
                <select
                  value={targetGroup}
                  onChange={(e) => setTargetGroup(e.target.value as any)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700 cursor-pointer"
                >
                  <option value="all">Todos os Membros ({localMembers.length} pessoas)</option>
                  <option value="pastors">Somente Corpo de Obreiros / Pastores</option>
                  <option value="youth">Somente Jovens / Círculo de Oração</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600">Mensagem do Comunicado *</label>
                <textarea
                  required
                  rows={6}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Escreva a circular aqui... Ex: A paz do Senhor, amados! Convidamos toda a igreja para nossa grande vigília de oração nesta sexta..."
                  className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-4 py-2.5 outline-none font-sans text-xs leading-relaxed"
                />
              </div>

              <button
                type="submit"
                disabled={isBroadcasting || !message.trim()}
                className="w-full py-2.5 bg-blue-600 disabled:bg-slate-200 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md shadow-blue-600/10 flex items-center justify-center gap-1.5 cursor-pointer text-center"
              >
                <Send className="w-4 h-4" /> Disparar WhatsApp em Massa
              </button>
            </form>
          </div>

          {/* Broadcast transmission monitor or preview */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            {isBroadcasting ? (
              <div className="space-y-6 my-auto text-center">
                <div className="flex justify-center">
                  <Smartphone className="w-12 h-12 text-blue-600 animate-bounce" />
                </div>
                <div className="space-y-2 max-w-[320px] mx-auto">
                  <h4 className="text-sm font-extrabold text-slate-900">Enviando Transmissão...</h4>
                  <p className="text-xs text-slate-400">Processando fila de WhatsApp e disparando mensagens criptografadas.</p>
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5 max-w-[340px] mx-auto">
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>Enviado: {broadcastSuccessCount} mensagens</span>
                    <span>{broadcastProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-100" 
                      style={{ width: `${broadcastProgress}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col justify-between space-y-8">
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-blue-600 animate-pulse" /> Canal de Monitoramento
                  </h4>
                  <p className="text-xs text-slate-500">O sistema se conecta de forma segura ao gateway de WhatsApp para disparar comunicados individuais, respeitando os termos de uso.</p>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-xs space-y-2 text-slate-600 font-sans leading-relaxed">
                  <p className="font-bold text-slate-800">Dica de Layout:</p>
                  <p>Mantenha suas mensagens curtas e objetivas. Utilize marcadores em negrito (asterisco) para destacar locais, datas e horários de escalas de cultos.</p>
                </div>

                <span className="text-[10px] text-slate-400 italic text-center block">
                  Status do Link API: <strong className="text-green-700 font-bold uppercase">● Conectado</strong>
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal - Agendar Evento */}
      {showEventModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-2xl">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Agendar Novo Evento</h4>
                <p className="text-[11px] text-slate-500">Adicione programações e escalas à agenda geral.</p>
              </div>
              <button onClick={() => setShowEventModal(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Título do Evento *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Grande Santa Ceia do Senhor"
                  className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Categoria *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700 cursor-pointer"
                  >
                    <option value="Culto de Doutrina">Culto de Doutrina</option>
                    <option value="Santa Ceia">Santa Ceia</option>
                    <option value="Culto de Jovens">Culto de Jovens</option>
                    <option value="Reunião de Obreiros">Reunião de Obreiros</option>
                    <option value="Evangelismo Externo">Evangelismo Externo</option>
                    <option value="Festividade Anual">Festividade Anual</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Local do Evento *</label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Ex: Templo Sede"
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Data Agendamento *</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Horário Início *</label>
                  <input
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600">Anotações / Descrição Breve</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex: Convocação geral de obreiros com farda azul."
                  className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Confirmar Agendamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
