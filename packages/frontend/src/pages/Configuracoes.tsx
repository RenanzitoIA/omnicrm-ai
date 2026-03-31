import { useState, useEffect } from 'react';
import { 
  Key, 
  Bell, 
  Users, 
  Database, 
  Zap, 
  Shield, 
  Save, 
  Loader,
  CheckCircle,
  XCircle,
  RefreshCw,
  Smartphone
} from 'lucide-react';

export function Configuracoes() {
  const [activeTab, setActiveTab] = useState('api');
  const [testing, setTesting] = useState<string | null>(null);
  const [evolutionConfig, setEvolutionConfig] = useState<any>(null);
  const [apiKeys, setApiKeys] = useState({
    openai: '',
    anthropic: '',
    minimax: '',
    minimaxGroup: ''
  });

  useEffect(() => {
    if (activeTab === 'canais') {
      fetchEvolutionConfig();
    }
  }, [activeTab]);

  async function fetchEvolutionConfig() {
    try {
      const res = await fetch('/api/evolution/config');
      const data = await res.json();
      setEvolutionConfig(data);
    } catch (e) {
      console.error('Erro ao buscar config:', e);
    }
  }

  async function testConnection(type: string) {
    setTesting(type);
    try {
      if (type === 'evolution') {
        const res = await fetch('/api/evolution/testar-conexao');
        const data = await res.json();
        setEvolutionConfig((prev: any) => ({ ...prev, connectionTest: data }));
      }
    } catch (e) {
      console.error('Erro ao testar:', e);
    } finally {
      setTesting(null);
    }
  }

  const tabs = [
    { id: 'api', label: 'API Keys', icon: Key },
    { id: 'agentes', label: 'Agentes', icon: Zap },
    { id: 'canais', label: 'Canais', icon: Users },
    { id: 'notificacoes', label: 'Notificações', icon: Bell },
    { id: 'banco', label: 'Database', icon: Database },
    { id: 'seguranca', label: 'Segurança', icon: Shield },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Configurações</h2>
        <p className="text-gray-400">Gerencie as configurações do sistema</p>
      </div>

      <div className="flex gap-6">
        <div className="w-56 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary/20 text-primary'
                  : 'text-gray-400 hover:bg-surface-light hover:text-white'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 card">
          {activeTab === 'api' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">API Keys</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">OpenAI API Key</label>
                  <input 
                    type="password" 
                    className="input w-full" 
                    placeholder="sk-..."
                    value={apiKeys.openai}
                    onChange={(e) => setApiKeys({...apiKeys, openai: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Anthropic API Key</label>
                  <input 
                    type="password" 
                    className="input w-full" 
                    placeholder="sk-ant-..."
                    value={apiKeys.anthropic}
                    onChange={(e) => setApiKeys({...apiKeys, anthropic: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Minimax API Key</label>
                  <input 
                    type="password" 
                    className="input w-full" 
                    placeholder="API Key"
                    value={apiKeys.minimax}
                    onChange={(e) => setApiKeys({...apiKeys, minimax: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Minimax Group ID</label>
                  <input 
                    type="text" 
                    className="input w-full" 
                    placeholder="Group ID"
                    value={apiKeys.minimaxGroup}
                    onChange={(e) => setApiKeys({...apiKeys, minimaxGroup: e.target.value})}
                  />
                </div>
              </div>

              <button className="btn btn-primary flex items-center gap-2">
                <Save className="w-4 h-4" />
                Salvar alterações
              </button>
            </div>
          )}

          {activeTab === 'agentes' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Configuração dos Agentes</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-background rounded-lg">
                  <div>
                    <p className="font-medium">Prospecção</p>
                    <p className="text-sm text-gray-400">Intervalo: 5 minutos</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-background rounded-lg">
                  <div>
                    <p className="font-medium">Qualificação BANT</p>
                    <p className="text-sm text-gray-400">Intervalo: 5 minutos</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-background rounded-lg">
                  <div>
                    <p className="font-medium">Nutrição</p>
                    <p className="text-sm text-gray-400">Intervalo: 30 minutos</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-background rounded-lg">
                  <div>
                    <p className="font-medium">Fechamento</p>
                    <p className="text-sm text-gray-400">Intervalo: 5 minutos</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>

              <a href="/agentes/admin" className="btn btn-secondary block text-center">
                Gerenciar Agentes & Times
              </a>
            </div>
          )}

          {activeTab === 'canais' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Canais de Comunicação</h3>
              
              <div className="p-4 bg-background rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                      <Smartphone className="w-6 h-6 text-green-400" />
                    </div>
                    <div>
                      <p className="font-medium">WhatsApp - Evolution API</p>
                      <p className="text-sm text-gray-400">Gateway HTTP</p>
                    </div>
                  </div>
                  {evolutionConfig?.connectionTest?.success ? (
                    <span className="flex items-center gap-2 px-2 py-1 bg-green-500/20 text-green-400 rounded-full text-sm">
                      <CheckCircle className="w-4 h-4" />
                      Conectado
                    </span>
                  ) : (
                    <span className="flex items-center gap-2 px-2 py-1 bg-red-500/20 text-red-400 rounded-full text-sm">
                      <XCircle className="w-4 h-4" />
                      Desconectado
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">API URL</label>
                    <input 
                      className="input w-full" 
                      defaultValue={evolutionConfig?.apiUrl || 'http://localhost:8080'}
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Status</label>
                    <div className="flex items-center gap-2 h-10 px-3 bg-surface-light rounded-lg">
                      {testing === 'evolution' ? (
                        <RefreshCw className="w-4 h-4 animate-spin text-gray-400" />
                      ) : evolutionConfig?.connectionTest?.success ? (
                        <>
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          <span className="text-green-400">Online</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-red-400" />
                          <span className="text-red-400">Offline</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => testConnection('evolution')}
                  disabled={testing === 'evolution'}
                  className="btn btn-secondary flex items-center gap-2"
                >
                  {testing === 'evolution' ? (
                    <Loader className="w-4 h-4 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4" />
                  )}
                  Testar Conexão
                </button>

                {evolutionConfig?.connectionTest && !evolutionConfig.connectionTest.success && (
                  <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <p className="text-sm text-red-400">
                      {evolutionConfig.connectionTest.message}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {evolutionConfig.connectionTest.hint}
                    </p>
                  </div>
                )}
              </div>
              
              <div className="p-4 bg-background rounded-lg opacity-50">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">📸</span>
                    <div>
                      <p className="font-medium">Instagram</p>
                      <p className="text-sm text-gray-400">Graph API</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 bg-gray-500/20 text-gray-400 rounded-full text-sm">Em breve</span>
                </div>
              </div>
              
              <div className="p-4 bg-background rounded-lg opacity-50">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">📧</span>
                    <div>
                      <p className="font-medium">Email</p>
                      <p className="text-sm text-gray-400">SMTP</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 bg-gray-500/20 text-gray-400 rounded-full text-sm">Em breve</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notificacoes' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Notificações</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-background rounded-lg">
                  <div>
                    <p className="font-medium">Novos leads</p>
                    <p className="text-sm text-gray-400">Notificar quando um novo lead entrar</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-11 h-6 bg-surface-light rounded-full peer peer-checked:bg-primary after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
                  </label>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-background rounded-lg">
                  <div>
                    <p className="font-medium">Leads quentes</p>
                    <p className="text-sm text-gray-400">Notificar quando um lead atingir score 70+</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-11 h-6 bg-surface-light rounded-full peer peer-checked:bg-primary after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
                  </label>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-background rounded-lg">
                  <div>
                    <p className="font-medium">Conversões</p>
                    <p className="text-sm text-gray-400">Notificar quando um lead se tornar cliente</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-11 h-6 bg-surface-light rounded-full peer peer-checked:bg-primary after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
                  </label>
                </div>
              </div>

              <button className="btn btn-primary flex items-center gap-2">
                <Save className="w-4 h-4" />
                Salvar alterações
              </button>
            </div>
          )}

          {activeTab === 'banco' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Database</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Database URL</label>
                  <input 
                    type="text" 
                    className="input w-full" 
                    placeholder="postgresql://..."
                    defaultValue="postgresql://postgres:postgres@localhost:5432/omnicrm"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Redis URL</label>
                  <input 
                    type="text" 
                    className="input w-full" 
                    placeholder="redis://..."
                    defaultValue="redis://localhost:6379"
                    disabled
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'seguranca' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Segurança</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">JWT Secret</label>
                  <input 
                    type="password" 
                    className="input w-full" 
                    placeholder="Secret key"
                    defaultValue="omnicrm_super_secret_key_change_in_production"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Webhook Verify Token</label>
                  <input 
                    type="text" 
                    className="input w-full" 
                    placeholder="Token"
                    defaultValue="omnicrm_secret_token"
                    disabled
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}