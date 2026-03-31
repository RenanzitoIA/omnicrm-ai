import { useState, useEffect } from 'react';
import { 
  Users, 
  MessageSquare, 
  TrendingUp, 
  Target,
  Zap,
  ArrowUpRight,
  ArrowDownRight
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
  Cell
} from 'recharts';

interface DashboardData {
  totalLeads: number;
  leadsHoje: number;
  tarefasPendentes: number;
  conversoes: number;
  porStatus: { status: string; _count: number }[];
  porTemperatura: { temperatura: string; _count: number }[];
}

const COLORS = ['#8B5CF6', '#06B6D4', '#F59E0B', '#10B981', '#EF4444'];

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard/resumo')
      .then(res => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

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

  const chartData = [
    { name: 'Seg', leads: 12 },
    { name: 'Ter', leads: 19 },
    { name: 'Qua', leads: 15 },
    { name: 'Qui', leads: 28 },
    { name: 'Sex', leads: 22 },
    { name: 'Sáb', leads: 8 },
    { name: 'Dom', leads: 5 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Dashboard</h2>
          <p className="text-gray-400">Visão geral das métricas</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          <span className="text-sm text-gray-400">CÉREBRO ativo</span>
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
              <XAxis dataKey="name" stroke="#94A3B8" />
              <YAxis stroke="#94A3B8" />
              <Tooltip 
                contentStyle={{ background: '#1E293B', border: '1px solid #334155' }}
                labelStyle={{ color: '#F8FAFC' }}
              />
              <Area type="monotone" dataKey="leads" stroke="#8B5CF6" fillOpacity={1} fill="url(#colorLeads)" />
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
                {data?.porTemperatura.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ background: '#1E293B', border: '1px solid #334155' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-4">
            {data?.porTemperatura.map((item, index) => (
              <div key={item.temperatura} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }}></div>
                <span className="text-sm text-gray-400 capitalize">{item.temperatura}</span>
                <span className="text-sm font-medium">{item._count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Agentes Ativos</h3>
          <div className="space-y-4">
            {['Prospecção', 'Enriquecimento', 'Marketing', 'Comercial'].map((agente, index) => (
              <div key={agente} className="flex items-center justify-between p-3 bg-background rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: COLORS[index] + '20' }}>
                    <Bot className="w-4 h-4" style={{ color: COLORS[index] }} />
                  </div>
                  <div>
                    <p className="font-medium">{agente}</p>
                    <p className="text-xs text-gray-400">Processando automaticamente</p>
                  </div>
                </div>
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Canais</h3>
          <div className="space-y-4">
            {[
              { canal: 'WhatsApp', icon: MessageSquare, count: 45 },
              { canal: 'Instagram', icon: MessageSquare, count: 23 },
              { canal: 'Facebook', icon: MessageSquare, count: 12 },
              { canal: 'Email', icon: MessageSquare, count: 8 },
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

function Bot({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z" />
    </svg>
  );
}