import { useState, useEffect } from 'react';
import { useApi, useAuth } from '../context/AuthContext';
import { MoreVertical, Plus, Filter, Search } from 'lucide-react';

interface Lead {
  id: string;
  nome: string | null;
  email: string | null;
  telefone: string;
  empresa: string | null;
  etapaVendas: string;
  temperatura: string;
  scoreBANT: number;
  createdAt: string;
}

interface KanbanColumn {
  id: string;
  title: string;
  color: string;
}

const columns: KanbanColumn[] = [
  { id: 'LEAD', title: 'Novos Leads', color: '#8B5CF6' },
  { id: 'QUALIFICACAO', title: 'Qualificação', color: '#06B6D4' },
  { id: 'ABORDAGEM', title: 'Abordagem', color: '#F59E0B' },
  { id: 'PROPOSTA', title: 'Proposta', color: '#10B981' },
  { id: 'NEGOCIACAO', title: 'Negociação', color: '#EC4899' },
  { id: 'VENDIDO', title: 'Fechado', color: '#22C55E' },
];

export function Leads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const api = useApi();

  useEffect(() => {
    loadLeads();
  }, []);

  const loadLeads = async () => {
    try {
      const res = await api('/leads?limit=100');
      const data = await res.json();
      setLeads(data.leads || []);
    } catch (error) {
      console.error('Erro ao carregar leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const leadsPorColuna = columns.reduce((acc, col) => {
    acc[col.id] = leads.filter(l => l.etapaVendas === col.id);
    return acc;
  }, {} as Record<string, Lead[]>);

  const filteredLeads = (colunaId: string) => {
    const columnLeads = leadsPorColuna[colunaId] || [];
    if (!searchTerm) return columnLeads;
    return columnLeads.filter(l => 
      l.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.empresa?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const getTemperaturaColor = (temp: string) => {
    const colors: Record<string, string> = {
      QUENTE: 'bg-red-500/20 text-red-400 border-red-500/30',
      MORNO: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
      FRIO: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    };
    return colors[temp] || 'bg-slate-500/20 text-slate-400 border-slate-500/30';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Pipeline de Vendas</h2>
          <p className="text-gray-400">{leads.length} leads no funil</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar leads..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 rounded-lg text-white">
            <Plus className="w-4 h-4" />
            Novo Lead
          </button>
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((coluna) => (
          <div key={coluna.id} className="flex-shrink-0 w-72">
            <div 
              className="flex items-center justify-between p-3 rounded-t-lg"
              style={{ backgroundColor: coluna.color + '20', borderTop: `3px solid ${coluna.color}` }}
            >
              <h3 className="font-semibold text-white">{coluna.title}</h3>
              <span className="px-2 py-1 bg-slate-700 rounded text-sm text-gray-300">
                {filteredLeads(coluna.id).length}
              </span>
            </div>
            
            <div className="bg-slate-800/50 rounded-b-lg p-2 space-y-2 min-h-[400px]">
              {filteredLeads(coluna.id).map((lead) => (
                <div 
                  key={lead.id}
                  className="p-3 bg-slate-800 border border-slate-700 rounded-lg hover:border-slate-600 cursor-pointer transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-medium text-white">
                        {lead.nome || lead.telefone}
                      </p>
                      {lead.empresa && (
                        <p className="text-sm text-gray-400">{lead.empresa}</p>
                      )}
                    </div>
                    <button className="text-gray-400 hover:text-white">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-2">
                    {lead.email && (
                      <p className="text-xs text-gray-400 truncate">{lead.email}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 text-xs rounded border ${getTemperaturaColor(lead.temperatura)}`}>
                      {lead.temperatura.toLowerCase()}
                    </span>
                    {lead.scoreBANT > 0 && (
                      <span className="text-xs text-gray-400">
                        Score: {lead.scoreBANT}
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {filteredLeads(coluna.id).length === 0 && (
                <div className="text-center py-8 text-gray-500 text-sm">
                  Nenhum lead
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}