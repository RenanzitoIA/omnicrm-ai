import { useState, useEffect } from 'react';
import { Megaphone, Plus, Play, Pause, Users, Mail, MessageSquare } from 'lucide-react';

interface Campanha {
  id: string;
  nome: string;
  descricao: string | null;
  tipo: string;
  status: string;
  _count: { leads: number };
}

export function Campanhas() {
  const [campanhas, setCampanhas] = useState<Campanha[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetch('/api/campanhas')
      .then(res => res.json())
      .then(setCampanhas)
      .finally(() => setLoading(false));
  }, []);

  async function ativarCampanha(id: string) {
    await fetch(`/api/campanhas/${id}/ativar`, { method: 'POST' });
    const res = await fetch('/api/campanhas');
    setCampanhas(await res.json());
  }

  async function pausarCampanha(id: string) {
    await fetch(`/api/campanhas/${id}/pausar`, { method: 'POST' });
    const res = await fetch('/api/campanhas');
    setCampanhas(await res.json());
  }

  function getTipoIcon(tipo: string) {
    switch (tipo) {
      case 'email': return <Mail className="w-4 h-4" />;
      case 'whatsapp': return <MessageSquare className="w-4 h-4" />;
      default: return <Megaphone className="w-4 h-4" />;
    }
  }

  function getStatusBadge(status: string) {
    switch (status) {
      case 'ativa': return 'bg-green-500/20 text-green-400';
      case 'pausada': return 'bg-yellow-500/20 text-yellow-400';
      case 'rascunho': return 'bg-gray-500/20 text-gray-400';
      case 'finalizada': return 'bg-blue-500/20 text-blue-400';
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
          <h2 className="text-2xl font-bold">Campanhas</h2>
          <p className="text-gray-400">Crie e gerencie campanhas de nutrição</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Nova Campanha
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Nova Campanha</h3>
          <form className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <input placeholder="Nome da campanha" className="input" />
              <select className="input">
                <option value="">Selecione o tipo</option>
                <option value="email">Email</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="instagram">Instagram</option>
              </select>
            </div>
            <textarea placeholder="Descrição da campanha..." className="input w-full h-24" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="btn bg-surface-light">
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                Criar Campanha
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {campanhas.map((campanha) => (
          <div key={campanha.id} className="card">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                  {getTipoIcon(campanha.tipo)}
                </div>
                <div>
                  <h3 className="font-semibold">{campanha.nome}</h3>
                  <p className="text-xs text-gray-400 capitalize">{campanha.tipo}</p>
                </div>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs ${getStatusBadge(campanha.status)}`}>
                {campanha.status}
              </span>
            </div>

            {campanha.descricao && (
              <p className="text-sm text-gray-400 mb-4">{campanha.descricao}</p>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-surface-light">
              <div className="flex items-center gap-2 text-gray-400">
                <Users className="w-4 h-4" />
                <span className="text-sm">{campanha._count?.leads || 0} leads</span>
              </div>
              <div className="flex gap-2">
                {campanha.status === 'rascunho' && (
                  <button 
                    onClick={() => ativarCampanha(campanha.id)}
                    className="p-2 hover:bg-surface-light rounded-lg text-green-400"
                  >
                    <Play className="w-4 h-4" />
                  </button>
                )}
                {campanha.status === 'ativa' && (
                  <button 
                    onClick={() => pausarCampanha(campanha.id)}
                    className="p-2 hover:bg-surface-light rounded-lg text-yellow-400"
                  >
                    <Pause className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {campanhas.length === 0 && (
          <div className="col-span-full card text-center py-12">
            <Megaphone className="w-12 h-12 mx-auto mb-4 text-gray-500" />
            <p className="text-gray-400">Nenhuma campanha criada ainda</p>
          </div>
        )}
      </div>
    </div>
  );
}