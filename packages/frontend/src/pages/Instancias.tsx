import { useState, useEffect } from 'react';
import { 
  Smartphone, 
  Plus, 
  RefreshCw, 
  Trash2, 
  QrCode, 
  CheckCircle, 
  XCircle,
  Loader
} from 'lucide-react';

interface Instancia {
  instanceName: string;
  owner: string;
  status: string;
}

export function Instancias() {
  const [instancias, setInstancias] = useState<Instancia[]>([]);
  const [loading, setLoading] = useState(true);
  const [criando, setCriando] = useState(false);
  const [instanceName, setInstanceName] = useState('');
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [conectando, setConectando] = useState<string | null>(null);

  useEffect(() => {
    fetchInstancias();
  }, []);

  async function fetchInstancias() {
    setLoading(true);
    try {
      const res = await fetch('/api/evolution/instancias');
      const data = await res.json();
      setInstancias(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('Erro ao buscar instâncias:', e);
    } finally {
      setLoading(false);
    }
  }

  async function criarInstancia() {
    if (!instanceName.trim()) return;
    
    setCriando(true);
    try {
      await fetch('/api/evolution/criar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ instanceName })
      });
      setInstanceName('');
      fetchInstancias();
    } catch (e) {
      console.error('Erro ao criar instância:', e);
    } finally {
      setCriando(false);
    }
  }

  async function conectarInstancia(name: string) {
    setConectando(name);
    try {
      const res = await fetch(`/api/evolution/conectar/${name}`);
      const data = await res.json();
      if (data.qrCode) {
        setQrCode(data.qrCode);
      }
    } catch (e) {
      console.error('Erro ao conectar:', e);
    } finally {
      setConectando(null);
    }
  }

  async function deletarInstancia(name: string) {
    if (!confirm(`Deletar instância ${name}?`)) return;
    
    try {
      await fetch(`/api/evolution/instancia/${name}`, { method: 'DELETE' });
      fetchInstancias();
    } catch (e) {
      console.error('Erro ao deletar:', e);
    }
  }

  function getStatusBadge(status: string) {
    switch (status?.toLowerCase()) {
      case 'connected':
        return { icon: CheckCircle, class: 'bg-green-500/20 text-green-400', text: 'Conectado' };
      case 'open':
        return { icon: RefreshCw, class: 'bg-yellow-500/20 text-yellow-400', text: 'Conectando' };
      default:
        return { icon: XCircle, class: 'bg-red-500/20 text-red-400', text: 'Desconectado' };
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
          <h2 className="text-2xl font-bold">Instâncias WhatsApp</h2>
          <p className="text-gray-400">Gerencie suas conexões WhatsApp via Evolution API</p>
        </div>
        <button onClick={fetchInstancias} className="btn btn-secondary flex items-center gap-2">
          <RefreshCw className="w-4 h-4" />
          Atualizar
        </button>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Criar Nova Instância</h3>
        <div className="flex gap-4">
          <input
            type="text"
            placeholder="Nome da instância (ex: omnicrm-principal)"
            className="input flex-1"
            value={instanceName}
            onChange={(e) => setInstanceName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && criarInstancia()}
          />
          <button 
            onClick={criarInstancia}
            disabled={criando || !instanceName.trim()}
            className="btn btn-primary flex items-center gap-2"
          >
            {criando ? <Loader className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Criar
          </button>
        </div>
      </div>

      {qrCode && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Escaneie o QR Code</h3>
            <button onClick={() => setQrCode(null)} className="text-gray-400 hover:text-white">
              <XCircle className="w-5 h-5" />
            </button>
          </div>
          <div className="flex justify-center p-4 bg-white rounded-lg">
            <img src={qrCode} alt="QR Code" className="max-w-xs" />
          </div>
          <p className="text-center text-sm text-gray-400 mt-4">
            Escaneie com o WhatsApp em Configurações {'>'} Aparelho conectado
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {instancias.map((inst) => {
          const statusInfo = getStatusBadge(inst.status);
          const StatusIcon = statusInfo.icon;
          
          return (
            <div key={inst.instanceName} className="card">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                    <Smartphone className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{inst.instanceName}</h3>
                    <p className="text-xs text-gray-400">{inst.owner || 'Sem proprietário'}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <span className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${statusInfo.class}`}>
                  <StatusIcon className="w-4 h-4" />
                  {statusInfo.text}
                </span>
              </div>

              <div className="flex gap-2">
                {inst.status !== 'connected' && (
                  <button
                    onClick={() => conectarInstancia(inst.instanceName)}
                    disabled={conectando === inst.instanceName}
                    className="flex-1 btn btn-primary flex items-center justify-center gap-2"
                  >
                    {conectando === inst.instanceName ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <QrCode className="w-4 h-4" />
                    )}
                    {conectando === inst.instanceName ? 'Conectando...' : 'Conectar'}
                  </button>
                )}
                <button
                  onClick={() => deletarInstancia(inst.instanceName)}
                  className="p-3 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}

        {instancias.length === 0 && (
          <div className="col-span-full card text-center py-12">
            <Smartphone className="w-12 h-12 mx-auto mb-4 text-gray-500" />
            <p className="text-gray-400">Nenhuma instância criada</p>
            <p className="text-sm text-gray-500 mt-2">Crie uma instância acima para começar</p>
          </div>
        )}
      </div>
    </div>
  );
}