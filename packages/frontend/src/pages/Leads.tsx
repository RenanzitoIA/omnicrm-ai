import { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  X,
  Mail,
  Phone,
  Building
} from 'lucide-react';

interface Lead {
  id: string;
  nome: string | null;
  email: string | null;
  telefone: string;
  whatsapp: string | null;
  empresa: string | null;
  cargo: string | null;
  temperatura: string;
  score: number;
  status: string;
  etapaVendas: string;
  departamento: string;
  scoreBANT: number;
  orcamento: number | null;
  produto: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { interacoes: number; tarefas: number };
}

const STATUS_OPTIONS = ['NOVO', 'EM_QUALIFICACAO', 'QUALIFICADO', 'PROPOSTA_ENVIADA', 'EM_NEGOCIACAO', 'CLIENTE', 'PERDIDO', 'INATIVO'];
const TEMP_OPTIONS = ['FRIO', 'MORNO', 'QUENTE'];
const ETAPA_OPTIONS = ['LEAD', 'INTERESSADO', 'NEGOCIACAO', 'VENDIDO'];

export function Leads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterTemp, setFilterTemp] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  
  const [form, setForm] = useState({
    nome: '',
    email: '',
    telefone: '',
    whatsapp: '',
    empresa: '',
    cargo: '',
    temperatura: 'FRIO',
    status: 'NOVO',
    etapaVendas: 'LEAD',
    produto: '',
    orcamento: ''
  });

  useEffect(() => {
    fetchLeads();
  }, [search, filterTemp, filterStatus]);

  async function fetchLeads() {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (filterTemp) params.append('temperatura', filterTemp);
    if (filterStatus) params.append('status', filterStatus);
    
    try {
      const res = await fetch(`/api/leads?${params}`);
      const data = await res.json();
      setLeads(data.leads || []);
    } catch (e) {
      console.error('Erro ao buscar leads:', e);
    } finally {
      setLoading(false);
    }
  }

  async function salvarLead(e: React.FormEvent) {
    e.preventDefault();
    
    try {
      const payload = {
        ...form,
        orcamento: form.orcamento ? parseFloat(form.orcamento) : null
      };

      if (editingLead) {
        await fetch(`/api/leads/${editingLead.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        await fetch('/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }
      
      setShowModal(false);
      setEditingLead(null);
      resetForm();
      fetchLeads();
    } catch (e) {
      console.error('Erro ao salvar:', e);
      alert('Erro ao salvar lead');
    }
  }

  async function excluirLead(id: string) {
    if (!confirm('Tem certeza que deseja excluir este lead?')) return;
    
    try {
      await fetch(`/api/leads/${id}`, { method: 'DELETE' });
      fetchLeads();
    } catch (e) {
      console.error('Erro ao excluir:', e);
    }
  }

  function abrirEditar(lead: Lead) {
    setEditingLead(lead);
    setForm({
      nome: lead.nome || '',
      email: lead.email || '',
      telefone: lead.telefone || '',
      whatsapp: lead.whatsapp || '',
      empresa: lead.empresa || '',
      cargo: lead.cargo || '',
      temperatura: lead.temperatura,
      status: lead.status,
      etapaVendas: lead.etapaVendas,
      produto: lead.produto || '',
      orcamento: lead.orcamento?.toString() || ''
    });
    setShowModal(true);
  }

  function resetForm() {
    setForm({
      nome: '',
      email: '',
      telefone: '',
      whatsapp: '',
      empresa: '',
      cargo: '',
      temperatura: 'FRIO',
      status: 'NOVO',
      etapaVendas: 'LEAD',
      produto: '',
      orcamento: ''
    });
  }

  function getTemperaturaClass(temp: string) {
    switch (temp) {
      case 'QUENTE': return 'bg-red-500/20 text-red-400';
      case 'MORNO': return 'bg-yellow-500/20 text-yellow-400';
      default: return 'bg-blue-500/20 text-blue-400';
    }
  }

  function getStatusClass(status: string) {
    switch (status) {
      case 'CLIENTE': return 'bg-green-500/20 text-green-400';
      case 'VENDIDO': return 'bg-green-500/20 text-green-400';
      case 'EM_NEGOCIACAO': return 'bg-yellow-500/20 text-yellow-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Leads</h2>
          <p className="text-gray-400">{leads.length} leads cadastrados</p>
        </div>
        <button 
          onClick={() => { resetForm(); setEditingLead(null); setShowModal(true); }}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Novo Lead
        </button>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text"
            placeholder="Buscar por nome, email ou empresa..."
            className="input w-full pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <select 
          className="input"
          value={filterTemp}
          onChange={(e) => setFilterTemp(e.target.value)}
        >
          <option value="">Todas temperaturas</option>
          {TEMP_OPTIONS.map(t => (
            <option key={t} value={t}>{t.charAt(0) + t.slice(1).toLowerCase()}</option>
          ))}
        </select>
        
        <select 
          className="input"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">Todos status</option>
          {STATUS_OPTIONS.map(s => (
            <option key={s} value={s}>{s.replace('_', ' ')}</option>
          ))}
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-background">
              <tr>
                <th className="text-left p-4 text-gray-400 font-medium">Lead</th>
                <th className="text-left p-4 text-gray-400 font-medium">Contato</th>
                <th className="text-left p-4 text-gray-400 font-medium">Empresa</th>
                <th className="text-left p-4 text-gray-400 font-medium">Temp</th>
                <th className="text-left p-4 text-gray-400 font-medium">Score</th>
                <th className="text-left p-4 text-gray-400 font-medium">Status</th>
                <th className="text-left p-4 text-gray-400 font-medium">Etapa</th>
                <th className="text-left p-4 text-gray-400 font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id} className="border-t border-surface-light hover:bg-surface-light/50">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
                        {lead.nome?.charAt(0) || '?'}
                      </div>
                      <div>
                        <p className="font-medium">{lead.nome || 'Sem nome'}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(lead.createdAt).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="space-y-1">
                      {lead.email && (
                        <div className="flex items-center gap-1 text-sm text-gray-400">
                          <Mail className="w-3 h-3" />
                          <span className="truncate max-w-[150px]">{lead.email}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1 text-sm text-gray-400">
                        <Phone className="w-3 h-3" />
                        <span>{lead.whatsapp || lead.telefone}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <Building className="w-4 h-4 text-gray-400" />
                      <span>{lead.empresa || '-'}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs ${getTemperaturaClass(lead.temperatura)}`}>
                      {lead.temperatura}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-surface-light rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${(lead.scoreBANT / 150) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-400">{lead.scoreBANT}/150</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs ${getStatusClass(lead.status)}`}>
                      {lead.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="text-sm text-gray-300">{lead.etapaVendas}</span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={() => abrirEditar(lead)}
                        className="p-2 hover:bg-surface-light rounded-lg"
                      >
                        <Edit className="w-4 h-4 text-gray-400" />
                      </button>
                      <button 
                        onClick={() => excluirLead(lead.id)}
                        className="p-2 hover:bg-red-500/20 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {leads.length === 0 && (
          <div className="p-8 text-center text-gray-400">
            <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Nenhum lead encontrado</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">
                {editingLead ? 'Editar Lead' : 'Novo Lead'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-surface-light rounded">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={salvarLead} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Nome *</label>
                  <input
                    type="text"
                    required
                    className="input w-full"
                    value={form.nome}
                    onChange={(e) => setForm({...form, nome: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Email</label>
                  <input
                    type="email"
                    className="input w-full"
                    value={form.email}
                    onChange={(e) => setForm({...form, email: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Telefone *</label>
                  <input
                    type="text"
                    required
                    className="input w-full"
                    value={form.telefone}
                    onChange={(e) => setForm({...form, telefone: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">WhatsApp</label>
                  <input
                    type="text"
                    className="input w-full"
                    value={form.whatsapp}
                    onChange={(e) => setForm({...form, whatsapp: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Empresa</label>
                  <input
                    type="text"
                    className="input w-full"
                    value={form.empresa}
                    onChange={(e) => setForm({...form, empresa: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Cargo</label>
                  <input
                    type="text"
                    className="input w-full"
                    value={form.cargo}
                    onChange={(e) => setForm({...form, cargo: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Temperatura</label>
                  <select
                    className="input w-full"
                    value={form.temperatura}
                    onChange={(e) => setForm({...form, temperatura: e.target.value})}
                  >
                    {TEMP_OPTIONS.map(t => (
                      <option key={t} value={t}>{t.charAt(0) + t.slice(1).toLowerCase()}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Status</label>
                  <select
                    className="input w-full"
                    value={form.status}
                    onChange={(e) => setForm({...form, status: e.target.value})}
                  >
                    {STATUS_OPTIONS.map(s => (
                      <option key={s} value={s}>{s.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Etapa</label>
                  <select
                    className="input w-full"
                    value={form.etapaVendas}
                    onChange={(e) => setForm({...form, etapaVendas: e.target.value})}
                  >
                    {ETAPA_OPTIONS.map(e => (
                      <option key={e} value={e}>{e}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Produto de interesse</label>
                  <input
                    type="text"
                    className="input w-full"
                    value={form.produto}
                    onChange={(e) => setForm({...form, produto: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Orçamento</label>
                  <input
                    type="number"
                    step="0.01"
                    className="input w-full"
                    value={form.orcamento}
                    onChange={(e) => setForm({...form, orcamento: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="submit" className="flex-1 btn btn-primary">
                  {editingLead ? 'Salvar' : 'Criar'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="btn btn-secondary"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}