import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Wrench, 
  FileCheck, 
  AlertCircle, 
  FolderPlus, 
  Coins, 
  ClipboardCheck, 
  Calendar, 
  MapPin, 
  CheckCircle,
  X,
  FileCheck2,
  Tag
} from 'lucide-react';
import { PatrimonioItem, User, Church } from '../types';

interface PatrimonioViewProps {
  items: PatrimonioItem[];
  currentUser: User;
  activeChurch: Church;
  onAddItem: (item: PatrimonioItem) => void;
  onUpdateItem: (item: PatrimonioItem) => void;
  onLogAction: (action: string, details?: string) => void;
}

export default function PatrimonioView({
  items,
  currentUser,
  activeChurch,
  onAddItem,
  onUpdateItem,
  onLogAction
}: PatrimonioViewProps) {
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCondition, setSelectedCondition] = useState('');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedDeprecateItem, setSelectedDeprecateItem] = useState<PatrimonioItem | null>(null);

  // Form states - Asset
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Equipamentos de Som');
  const [acquisitionDate, setAcquisitionDate] = useState(new Date().toISOString().split('T')[0]);
  const [acquisitionValue, setAcquisitionValue] = useState('');
  const [condition, setCondition] = useState<'excelente' | 'bom' | 'manutencao' | 'baixado'>('excelente');
  const [serialNumber, setSerialNumber] = useState('');
  const [roomLocation, setRoomLocation] = useState('');

  // ACL Controls
  const pPat = currentUser.permissions.patrimonio;

  // Filter local church inventory
  const localItems = items.filter(it => it.churchId === activeChurch.id);

  const filteredItems = localItems.filter(it => {
    const matchesSearch = it.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (it.serialNumber && it.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory ? it.category === selectedCategory : true;
    const matchesCondition = selectedCondition ? it.condition === selectedCondition : true;
    return matchesSearch && matchesCategory && matchesCondition;
  });

  // Calculate statistics
  const totalItemsCount = localItems.length;
  const totalValuation = localItems.reduce((sum, it) => sum + (it.acquisitionValue || 0), 0);
  const maintenanceCount = localItems.filter(it => it.condition === 'manutencao').length;
  const excellentCount = localItems.filter(it => it.condition === 'excelente' || it.condition === 'bom').length;

  const handleSaveAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newItem: PatrimonioItem = {
      id: 'pat-' + Date.now(),
      churchId: activeChurch.id,
      name: name.trim(),
      category,
      acquisitionDate,
      acquisitionValue: Number(acquisitionValue) || undefined,
      condition,
      serialNumber: serialNumber.trim() || undefined,
      roomLocation: roomLocation.trim() || undefined
    };

    onAddItem(newItem);
    onLogAction('Cadastrou Patrimônio', `Cadastrou bem móvel/imóvel: ${newItem.name}`);
    setShowAddModal(false);

    // Reset fields
    setName('');
    setAcquisitionValue('');
    setSerialNumber('');
    setRoomLocation('');
  };

  const handleUpdateCondition = (item: PatrimonioItem, newCondition: PatrimonioItem['condition']) => {
    if (!pPat.edit) return;
    const updated = { ...item, condition: newCondition };
    onUpdateItem(updated);
    onLogAction('Atualizou Patrimônio', `Atualizou estado do bem "${item.name}" para: ${newCondition}`);
  };

  return (
    <div className="space-y-6" id="patrimonio-view">
      
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Bens Registrados</span>
            <span className="text-2xl font-extrabold text-slate-900">{totalItemsCount}</span>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Tag className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block font-sans">Patrimônio Líquido</span>
            <span className="text-xl font-extrabold text-blue-600">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalValuation)}
            </span>
          </div>
          <div className="p-3 bg-green-50 text-green-600 rounded-xl">
            <Coins className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Em Perfeito Estado</span>
            <span className="text-2xl font-extrabold text-slate-900">{excellentCount} bens</span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Em Manutenção</span>
            <span className="text-2xl font-extrabold text-amber-600">{maintenanceCount} itens</span>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Wrench className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Control Belt */}
      <div className="bg-white p-4 border border-slate-200 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              placeholder="Buscar por nome ou tombamento..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 outline-none w-64 shadow-sm focus:border-blue-500"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700 cursor-pointer"
          >
            <option value="">Categoria (Todas)</option>
            <option value="Equipamentos de Som">Equipamentos de Som</option>
            <option value="Instrumentos Musicais">Instrumentos Musicais</option>
            <option value="Mobiliário e Assentos">Mobiliário e Assentos</option>
            <option value="Iluminação e Vídeo">Iluminação e Vídeo</option>
            <option value="Informática e Escritório">Informática e Escritório</option>
            <option value="Imóveis e Terrenos">Imóveis e Terrenos</option>
          </select>

          <select
            value={selectedCondition}
            onChange={(e) => setSelectedCondition(e.target.value)}
            className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700 cursor-pointer"
          >
            <option value="">Conservação (Todas)</option>
            <option value="excelente">Excelente Estado</option>
            <option value="bom">Bom Estado</option>
            <option value="manutencao">Necessita Manutenção</option>
            <option value="baixado">Baixado / Depreciado</option>
          </select>
        </div>

        {/* Action Button */}
        {pPat.create && (
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/10 flex items-center gap-1.5 cursor-pointer self-start md:self-auto"
            id="btn-add-asset"
          >
            <Plus className="w-4 h-4" /> Novo Patrimônio
          </button>
        )}
      </div>

      {/* Grid of Assets */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredItems.map(it => (
          <div key={it.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 hover:shadow-md transition-shadow">
            
            {/* Header info */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-2.5 py-0.5 rounded-full font-mono">
                {it.category}
              </span>
              
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                it.condition === 'excelente' ? 'bg-green-50 text-green-700 border border-green-200' :
                it.condition === 'bom' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                it.condition === 'manutencao' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                'bg-slate-100 text-slate-400 border border-slate-200 line-through'
              }`}>
                {it.condition === 'excelente' ? 'Excelente' :
                 it.condition === 'bom' ? 'Operacional' :
                 it.condition === 'manutencao' ? 'Em reparo' :
                 'Baixado'}
              </span>
            </div>

            {/* Asset Title */}
            <div>
              <h4 className="text-sm font-bold text-slate-900">{it.name}</h4>
              {it.serialNumber && (
                <p className="text-[10px] font-mono text-slate-400 mt-1">Nº Tombamento / Tag: {it.serialNumber}</p>
              )}
            </div>

            {/* Metadata fields */}
            <div className="grid grid-cols-2 gap-2 text-xs border-y border-slate-100 py-3.5 my-1.5 font-sans">
              <div className="flex items-center gap-1.5 text-slate-500">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>Sala: <strong className="text-slate-700 font-bold">{it.roomLocation || 'Auditório'}</strong></span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-500 justify-end">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Adquirido: <strong className="text-slate-700 font-mono text-[10px]">
                  {new Date(it.acquisitionDate + 'T00:00:00').toLocaleDateString('pt-BR')}
                </strong></span>
              </div>
            </div>

            {/* Asset valuation and action buttons */}
            <div className="flex items-center justify-between pt-1 text-xs">
              <div>
                <span className="text-[9px] text-slate-400 uppercase tracking-wider block">Valor de Compra</span>
                <span className="font-mono font-bold text-slate-800 text-sm">
                  {it.acquisitionValue 
                    ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(it.acquisitionValue)
                    : 'R$ Não Informado'}
                </span>
              </div>

              {pPat.edit && (
                <div className="flex items-center gap-1">
                  {it.condition !== 'manutencao' && it.condition !== 'baixado' && (
                    <button
                      onClick={() => handleUpdateCondition(it, 'manutencao')}
                      className="p-1.5 hover:bg-amber-50 text-amber-700 border border-slate-200 rounded-lg cursor-pointer"
                      title="Solicitar Manutenção"
                    >
                      <Wrench className="w-4 h-4" />
                    </button>
                  )}
                  {it.condition === 'manutencao' && (
                    <button
                      onClick={() => handleUpdateCondition(it, 'excelente')}
                      className="p-1.5 hover:bg-green-50 text-green-700 border border-slate-200 rounded-lg cursor-pointer"
                      title="Resolver Manutenção"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                  )}
                  {it.condition !== 'baixado' && (
                    <button
                      onClick={() => handleUpdateCondition(it, 'baixado')}
                      className="p-1.5 hover:bg-rose-50 text-rose-700 border border-slate-200 rounded-lg cursor-pointer"
                      title="Baixar Item do Inventário"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
        {filteredItems.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-400 text-xs col-span-3">
            Nenhum patrimônio cadastrado ou localizado com estes filtros de busca.
          </div>
        )}
      </div>

      {/* Modal - Cadastrar Patrimônio */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-2xl">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Novo Patrimônio Eclesiástico</h4>
                <p className="text-[11px] text-slate-500">Adicionar um bem móvel ou imóvel ao inventário.</p>
              </div>
              <button onClick={() => setShowAddModal(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAsset} className="p-5 space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Nome do Bem / Descritivo *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Projetor Epson 4000 Lumens"
                  className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Categoria Inventário *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700 cursor-pointer"
                  >
                    <option value="Equipamentos de Som">Equipamentos de Som</option>
                    <option value="Instrumentos Musicais">Instrumentos Musicais</option>
                    <option value="Mobiliário e Assentos">Mobiliário e Assentos</option>
                    <option value="Iluminação e Vídeo">Iluminação e Vídeo</option>
                    <option value="Informática e Escritório">Informática e Escritório</option>
                    <option value="Imóveis e Terrenos">Imóveis e Terrenos</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Estado de Conservação *</label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value as any)}
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-semibold text-slate-700 cursor-pointer"
                  >
                    <option value="excelente">Excelente Estado</option>
                    <option value="bom">Bom / Operacional</option>
                    <option value="manutencao">Necessita Manutenção</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Data de Aquisição *</label>
                  <input
                    type="date"
                    required
                    value={acquisitionDate}
                    onChange={(e) => setAcquisitionDate(e.target.value)}
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Valor Pago (R$)</label>
                  <input
                    type="number"
                    value={acquisitionValue}
                    onChange={(e) => setAcquisitionValue(e.target.value)}
                    placeholder="0.00"
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Nº Patrimonial / Tombamento</label>
                  <input
                    type="text"
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    placeholder="Ex: PAT-2026-0043"
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Localização Física / Sala</label>
                  <input
                    type="text"
                    value={roomLocation}
                    onChange={(e) => setRoomLocation(e.target.value)}
                    placeholder="Ex: Sala de Som"
                    className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Gravar Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
