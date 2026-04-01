import { useState, useEffect } from 'react';
import { 
  Users, 
  MessageSquare, 
  TrendingUp, 
  Target,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  Bot,
  LogOut
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts';
import { useAuth, useApi } from '../context/AuthContext';

interface DashboardData {
  totalLeads: number;
  leadsHoje: number;
  tarefasPendentes: number;
  conversoes: number;
  porStatus: { status: string; _count: number }[];
  porTemperatura: { temperatura: string; _count: number }[];
  porEtapa: { etapa: string; _count: number }[];
  leadsPorDia: { data: string; quantidade: number }[];
}

const COLORS = ['#8B5CF6', '#06B6D4', '#F59E0B', '#10B981', '#EF4444', '#EC4899'];

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();
  const api = useApi();

  useEffect(() => {
    api('/dashboard/resumo')
      .then(res => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [api]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const stats = [
    { 
      label: 'Total de Leads', 
      value: data?.totalLeads || 0, 
      icon: Users, 
      change: '+12%',
      positive: true 
    },
    { 
      label: 'Leads Hoje', 
      value: data?.leadsHoje || 0, 
      icon: TrendingUp, 
      change: '+8%',
      positive: true 
    },
    { 
      label: 'Tarefas Pendentes', 
      value: data?.tarefasPendentes || 0, 
      icon: Target, 
      change: '-5%',
      positive: true 
    },
    { 
      label: 'Conversões', 
      value: data?.conversoes || 0, 
      icon: Zap, 
      change: '+23%',
      positive: true 
    },
  ];

  const chartData = data?.leadsPorDia || [
    { data: 'Seg', quantidade: 12 },
    { data: 'Ter', quantidade: 19 },
    { data: 'Qua', quantidade: 15 },
    { data: 'Qui', quantidade: 28 },
    { data: 'Sex', quantidade: 22 },
    { data: 'Sáb', quantidade: 8 },
    { data: 'Dom', quantidade: 5 },
  ];

  const getTemperaturaColor = (temp: string) => {
    const colors: Record<string, string> = {
      QUENTE: '#EF4444',
      MORNO: '#F59E0B',
      FRIO: '#06B6D4'
    };
    return colors[temp] || COLORS[0];
  };

  const getEtapaColor = (etapa: string) => {
    const colors: Record<string, string> = {
      LEAD: '#8B5CF6',
      QUALIFICACAO: '#06B6D4',
      ABORDAGEM: '#F59E0B',
      PROPOSTA: '#10B981',
      NEGOCIACAO: '#EC4899',
      VENDIDO: '#22C55E'
    };
    return colors[etapa] || COLORS[0];
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Dashboard</h2>
          <p className="text-gray-400">Bem-vindo, {user?.email}</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-sm text-gray-400">8 AI Agents ativos</span>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="card">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-primary" />
              </div>
              <div className={`flex items-center gap-1 text-sm ${stat.positive ? 'text-green-400' : 'text-red-400'}`}>
                {stat.positive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                {stat.change}
              </div>
            </div>
            <p className="text-3xl font-bold mb-1">{stat.value}</p>
            <p className="text-sm text-gray-400">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <h3 className="text-lg font-semibold mb-4">Leads por Dia</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="data" stroke="#94A3B8" />
              <YAxis stroke="#94A3B8" />
              <Tooltip 
                contentStyle={{ background: '#1E293B', border: '1px solid #334155' }}
                labelStyle={{ color: '#F8FAFC' }}
              />
              <Area type="monotone" dataKey="quantidade" stroke="#8B5CF6" fillOpacity={1} fill="url(#colorLeads)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Por Temperatura</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={data?.porTemperatura || []}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="_count"
                nameKey="temperatura"
              >
                {(data?.porTemperatura || []).map((_, index) => (
                  <Cell key={`cell-${index}`} fill={getTemperaturaColor(data.porTemperatura[index]?.temperatura)} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ background: '#1E293B', border: '1px solid #334155' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {(data?.porTemperatura || []).map((item, index) => (
              <div key={item.temperatura} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getTemperaturaColor(item.temperatura) }}></div>
                <span className="text-sm text-gray-400 capitalize">{item.temperatura.toLowerCase()}</span>
                <span className="text-sm font-medium">{item._count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Leads por Etapa</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={(data?.porEtapa || []).map(e => ({ etapa: e.etapa.replace('_', ' '), quantidade: e._count }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="etapa" stroke="#94A3B8" />
              <YAxis stroke="#94A3B8" />
              <Tooltip 
                contentStyle={{ background: '#1E293B', border: '1px solid #334155' }}
                labelStyle={{ color: '#F8FAFC' }}
              />
              <Bar dataKey="quantidade" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">8 AI Agents Ativos</h3>
          <div className="space-y-3">
            {[
              { nome: 'Nutrição de Leads', emoji: '🌱', status: 'Enriquecendo dados' },
              { nome: 'Lead Scoring', emoji: '🎯', status: 'Pontuando leads' },
              { nome: 'Proposta Comercial', emoji: '📋', status: 'Gerando propostas' },
              { nome: 'Copiloto de Vendas', emoji: '🧭', status: 'Auxiliando vendedores' },
              { nome: 'Atividades e Follow-ups', emoji: '📅', status: 'Gerenciando tarefas' },
              { nome: 'Coaching', emoji: '🎓', status: 'Analisando interações' },
              { nome: 'Copiloto de Atendimento', emoji: '🤝', status: 'Preparando handoffs' },
              { nome: 'Aprovações', emoji: '✅', status: 'Validando condições' },
            ].map((agente, index) => (
              <div key={agente.nome} className="flex items-center justify-between p-3 bg-background rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: COLORS[index % COLORS.length] + '20' }}>
                    <span className="text-sm">{agente.emoji}</span>
                  </div>
                  <div>
                    <p className="font-medium">{agente.nome}</p>
                    <p className="text-xs text-gray-400">{agente.status}</p>
                  </div>
                </div>
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Por Status</h3>
          <div className="space-y-2">
            {(data?.porStatus || []).map((item, index) => (
              <div key={item.status} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                  <span className="text-sm text-gray-400">{item.status.replace('_', ' ')}</span>
                </div>
                <span className="text-sm font-medium">{item._count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Canais de Origem</h3>
          <div className="space-y-3">
            {[
              { canal: 'WhatsApp', icon: MessageSquare, count: 45 },
              { canal: 'Instagram', icon: MessageSquare, count: 23 },
              { canal: 'Facebook', icon: MessageSquare, count: 12 },
              { canal: 'Website', icon: MessageSquare, count: 18 },
              { canal: 'Indicação', icon: MessageSquare, count: 8 },
            ].map((canal) => (
              <div key={canal.canal} className="flex items-center justify-between p-3 bg-background rounded-lg">
                <div className="flex items-center gap-3">
                  <canal.icon className="w-4 h-4 text-gray-400" />
                  <span className="font-medium">{canal.canal}</span>
                </div>
                <span className="text-primary font-semibold">{canal.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}