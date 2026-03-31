import { useState, useEffect } from 'react';
import { 
  Users, 
  Plus, 
  Edit, 
  Trash2, 
  X,
  Building2,
  Mail,
  Phone,
  Shield
} from 'lucide-react';

interface Agente {
  id: string;
  nome: string;
  email: string;
  telefone?: string;
  avatar?: string;
  team: string;
  departamento: string;
  tipo: string;
  ativo: boolean;
  cor: string;
  emoji: string;
  eGerente: boolean;
  automacaoAtivada: boolean;
  maxLeadsDia: number;
  _count?: { leads: number; tarefas: number };
}

const DEPARTAMENTOS = ['VENDAS', 'POS_VENDA', 'NUTRICAO', 'RECOMPRA'];
const TIPOS = ['SDR', 'QUALIFICADOR', 'VENDEDOR', 'NEGOCIADOR', 'CLOSER', 'NUTRICIONISTA', 'POS_VENDA', 'RECOMPRA', 'ADMINISTRATIVO', 'GERENTE'];
const CORES = ['#6366F1', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#06B6D4', '#EF4444', '#84CC16'];
const EMOJIS = ['🤖', '👤', '🧑‍💼', '📈', '💼', '🎯', '⭐', '🔥', '💪', '🚀'];

export function AgentesPage() {
  const [agentes, setAgentes] = useState<Agente[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAgente, setEditingAgente] = useState<Agente | null>(null);
  const [filterDept, setFilterDept] = useState('');
  const [filterTeam, setFilterTeam] = useState('');
  
  const [form, setForm] = useState({
    nome: '',
    email: '',
    telefone: '',
    team: 'Geral',
    departamento: 'VENDAS',
    tipo: 'SDR',
    cor: '#6366F1',
    emoji: '🤖',
    eGerente: false,
    automacaoAtivada: true,
    maxLeadsDia: 20
  });

  useEffect(() => {
    fetchAgentes();
  }, [filterDept, filterTeam]);

  async function fetchAgentes() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterDept) params.append('department', filterDept);
      if (filterTeam) params.append('team', filterTeam);
      
      const res = await fetch(`/api/agentes-admin?${params}`);
      const data = await res.json();
      setAgentes(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('Erro ao buscar agentes:', e);
    } finally {
      setLoading(false);
    }
  }

  async function salvarAgente(e: React.FormEvent) {
    e.preventDefault();
    
    try {
      if (editingAgente) {
        await fetch(`/api/agentes-admin/${editingAgente.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form)
        });
      } else {
        await fetch('/api/agentes-admin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form)
        });
      }
      
      setShowModal(false);
      setEditingAgente(null);
      resetForm();
      fetchAgentes();
    } catch (e) {
      console.error('Erro ao salvar:', e);
      alert('Erro ao salvar agente');
    }
  }

  async function excluirAgente(id: string) {
    if (!confirm('Desativar este agente?')) return;
    
    try {
      await fetch(`/api/agentes-admin/${id}`, { method: 'DELETE' });
      fetchAgentes();
    } catch (e) {
      console.error('Erro ao excluir:', e);
    }
  }

  function abrirEditar(agente: Agente) {
    setEditingAgente(agente);
    setForm({
      nome: agente.nome,
      email: agente.email,
      telefone: agente.telefone || '',
      team: agente.team,
      departamento: agente.departamento,
      tipo: agente.tipo,
      cor: agente.cor,
      emoji: agente.emoji,
      eGerente: agente.eGerente,
      automacaoAtivada: agente.automacaoAtivada,
      maxLeadsDia: agente.maxLeadsDia
    });
    setShowModal(true);
  }

  function resetForm() {
    setForm({
      nome: '',
      email: '',
      telefone: '',
      team: 'Geral',
      departamento: 'VENDAS',
      tipo: 'SDR',
      cor: '#6366F1',
      emoji: '🤖',
      eGerente: false,
      automacaoAtivada: true,
      maxLeadsDia: 20
    });
  }

  const teams = [...new Set(agentes.map(a => a.team))];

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
          <h2 className="text-2xl font-bold">Agentes & Times</h2>
          <p className="text-gray-400">{agentes.length} agentes cadastrados</p>
        </div>
        <button 
          onClick={() => { resetForm(); setEditingAgente(null); setShowModal(true); }}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Novo Agente
        </button>
      </div>

      <div className="flex gap-4">
        <select 
          className="input"
          value={filterDept}
          onChange={(e) => setFilterDept(e.target.value)}
        >
          <option value="">Todos departamentos</option>
          {DEPARTAMENTOS.map(d => (
            <option key={d} value={d}>{d.replace('_', ' ')}</option>
          ))}
        </select>
        
        <select 
          className="input"
          value={filterTeam}
          onChange={(e) => setFilterTeam(e.target.value)}
        >
          <option value="">Todos os times</option>
          {teams.map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agentes.map((agente) => (
          <div key={agente.id} className="card">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                  style={{ backgroundColor: `${agente.cor}20` }}
                >
                  {agente.emoji}
                </div>
                <div>
                  <h3 className="font-semibold">{agente.nome}</h3>
                  <p className="text-xs text-gray-400">{agente.tipo}</p>
                </div>
              </div>
              <div className="flex gap-1">
                <button 
                  onClick={() => abrirEditar(agente)}
                  className="p-2 hover:bg-surface-light rounded-lg"
                >
                  <Edit className="w-4 h-4 text-gray-400" />
                </button>
                <button 
                  onClick={() => excluirAgente(agente.id)}
                  className="p-2 hover:bg-red-500/20 rounded-lg"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-gray-400">
                <Mail className="w-4 h-4" />
                <span>{agente.email}</span>
              </div>
              {agente.telefone && (
                <div className="flex items-center gap-2 text-gray-400">
                  <Phone className="w-4 h-4" />
                  <span>{agente.telefone}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-gray-400">
                <Building2 className="w-4 h-4" />
                <span>{agente.team} • {agente.departamento.replace('_', ' ')}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-surface-light">
              <span className={`flex items-center gap-1 px-2 py-1 rounded text-xs ${agente.ativo ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
                {agente.ativo ? 'Ativo' : 'Inativo'}
              </span>
              <span className={`flex items-center gap-1 px-2 py-1 rounded text-xs ${agente.eGerente ? 'bg-yellow-500/20 text-yellow-400' : 'bg-gray-500/20 text-gray-400'}`}>
                <Shield className="w-3 h-3" />
                {agente.eGerente ? 'Gerente' : 'Agente'}
              </span>
              {agente._count && (
                <span className="ml-auto text-xs text-gray-400">
                  {agente._count.leads} leads
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {agentes.length === 0 && (
        <div className="card text-center py-12">
          <Users className="w-12 h-12 mx-auto mb-4 text-gray-500" />
          <p className="text-gray-400">Nenhum agente encontrado</p>
          <button 
            onClick={() => setShowModal(true)}
            className="btn btn-primary mt-4"
          >
            Criar primeiro agente
          </button>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">
                {editingAgente ? 'Editar Agente' : 'Novo Agente'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-surface-light rounded">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={salvarAgente} className="space-y-4">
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
                  <label className="block text-sm text-gray-400 mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    className="input w-full"
                    value={form.email}
                    onChange={(e) => setForm({...form, email: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Telefone</label>
                  <input
                    type="text"
                    className="input w-full"
                    value={form.telefone}
                    onChange={(e) => setForm({...form, telefone: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Team</label>
                  <input
                    type="text"
                    className="input w-full"
                    value={form.team}
                    onChange={(e) => setForm({...form, team: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Departamento</label>
                  <select
                    className="input w-full"
                    value={form.departamento}
                    onChange={(e) => setForm({...form, departamento: e.target.value})}
                  >
                    {DEPARTAMENTOS.map(d => (
                      <option key={d} value={d}>{d.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Tipo</label>
                  <select
                    className="input w-full"
                    value={form.tipo}
                    onChange={(e) => setForm({...form, tipo: e.target.value})}
                  >
                    {TIPOS.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Cor</label>
                  <div className="flex gap-2">
                    {CORES.map(c => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setForm({...form, cor: c})}
                        className={`w-8 h-8 rounded-lg ${form.cor === c ? 'ring-2 ring-white' : ''}`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Emoji</label>
                  <div className="flex gap-2">
                    {EMOJIS.map(e => (
                      <button
                        key={e}
                        type="button"
                        onClick={() => setForm({...form, emoji: e})}
                        className={`w-8 h-8 rounded-lg text-xl ${form.emoji === e ? 'ring-2 ring-white bg-surface-light' : ''}`}
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.eGerente}
                    onChange={(e) => setForm({...form, eGerente: e.target.checked})}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">É gerente?</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.automacaoAtivada}
                    onChange={(e) => setForm({...form, automacaoAtivada: e.target.checked})}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">Automação ativada</span>
                </label>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">Máximo de leads/dia</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  className="input w-full"
                  value={form.maxLeadsDia}
                  onChange={(e) => setForm({...form, maxLeadsDia: parseInt(e.target.value)})}
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button type="submit" className="flex-1 btn btn-primary">
                  {editingAgente ? 'Salvar' : 'Criar'}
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