import { useState, useEffect } from 'react';
import { Play, RefreshCw, Zap, Bot, Activity } from 'lucide-react';

interface AgenteStats {
  execucoes: number;
  ultimaAtividade: string;
}

interface AgentesData {
  prospector: AgenteStats;
  enriquecimento: AgenteStats;
  marketing: AgenteStats;
  comercial: AgenteStats;
}

const AGENTES = [
  { nome: 'Prospector', cor: '#8B5CF6', descricao: 'Identifica e qualifica leads automaticamente' },
  { nome: 'Enriquecimento', cor: '#06B6D4', descricao: 'Amplia dados dos leads com informações firmográficas' },
  { nome: 'Marketing', cor: '#F59E0B', descricao: 'Cria e executa campanhas de nutrição' },
  { nome: 'Comercial', cor: '#10B981', descricao: 'Fecha deals e negocia automaticamente' },
];

export function Agentes() {
  const [data, setData] = useState<AgentesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [executando, setExecutando] = useState<string | null>(null);

  useEffect(() => {
    fetchAgentes();
  }, []);

  async function fetchAgentes() {
    const res = await fetch('/api/agentes');
    const data = await res.json();
    setData(data);
    setLoading(false);
  }

  async function executarAgente(nome: string) {
    setExecutando(nome);
    try {
      await fetch(`/api/agentes/${nome}/executar`, { method: 'POST' });
      await fetchAgentes();
    } finally {
      setExecutando(null);
    }
  }

  async function executarCerebro() {
    setExecutando('cerebro');
    try {
      await fetch('/api/agentes/cerebro/executar', { method: 'POST' });
      await fetchAgentes();
    } finally {
      setExecutando(null);
    }
  }

  function getStats(nome: string): AgenteStats {
    const key = nome.toLowerCase() as keyof AgentesData;
    return data?.[key] || { execucoes: 0, ultimaAtividade: '' };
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
          <h2 className="text-2xl font-bold">Agentes IA</h2>
          <p className="text-gray-400">Gerencie e monitore os agentes autônomos</p>
        </div>
        <button 
          onClick={executarCerebro}
          disabled={executando === 'cerebro'}
          className="btn btn-primary flex items-center gap-2"
        >
          <Zap className={`w-4 h-4 ${executando === 'cerebro' ? 'animate-spin' : ''}`} />
          Executar CÉREBRO
        </button>
      </div>

      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">CÉREBRO - Orquestrador Central</h3>
            <p className="text-sm text-gray-400">Coordena a comunicação entre todos os agentes</p>
          </div>
          <span className="ml-auto flex items-center gap-2 px-3 py-1 bg-green-500/20 text-green-400 rounded-full">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Online
          </span>
        </div>
        
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-background rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-primary">4</p>
            <p className="text-sm text-gray-400">Agentes Ativos</p>
          </div>
          <div className="bg-background rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-secondary">24/7</p>
            <p className="text-sm text-gray-400">Disponibilidade</p>
          </div>
          <div className="bg-background rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-accent">{(data?.prospector?.execucoes || 0) + (data?.enriquecimento?.execucoes || 0) + (data?.marketing?.execucoes || 0) + (data?.comercial?.execucoes || 0)}</p>
            <p className="text-sm text-gray-400">Execuções Hoje</p>
          </div>
          <div className="bg-background rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-green-400">100%</p>
            <p className="text-sm text-gray-400">Uptime</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {AGENTES.map((agente) => {
          const stats = getStats(agente.nome);
          return (
            <div key={agente.nome} className="card">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-12 h-12 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${agente.cor}20` }}
                  >
                    <Bot className="w-6 h-6" style={{ color: agente.cor }} />
                  </div>
                  <div>
                    <h3 className="font-semibold">{agente.nome}</h3>
                    <p className="text-sm text-gray-400">{agente.descricao}</p>
                  </div>
                </div>
                <span className="flex items-center gap-2 text-green-400 text-sm">
                  <Activity className="w-4 h-4" />
                  Online
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-background rounded-lg p-3">
                  <p className="text-sm text-gray-400">Execuções</p>
                  <p className="text-xl font-bold" style={{ color: agente.cor }}>
                    {stats.execucoes}
                  </p>
                </div>
                <div className="bg-background rounded-lg p-3">
                  <p className="text-sm text-gray-400">Última Atividade</p>
                  <p className="text-sm font-medium">
                    {stats.ultimaAtividade 
                      ? new Date(stats.ultimaAtividade).toLocaleTimeString()
                      : '-'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => executarAgente(agente.nome)}
                disabled={executando === agente.nome}
                className="w-full btn flex items-center justify-center gap-2"
                style={{ backgroundColor: `${agente.cor}20`, color: agente.cor }}
              >
                {executando === agente.nome ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                {executando === agente.nome ? 'Executando...' : 'Executar Agora'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}