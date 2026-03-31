import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  MessageSquare, 
  Bot, 
  Megaphone, 
  Settings,
  Smartphone,
  Zap,
  Shield
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/leads', icon: Users, label: 'Leads' },
  { to: '/conversas', icon: MessageSquare, label: 'Conversas' },
  { to: '/agentes', icon: Bot, label: 'Agentes IA' },
  { to: '/agentes/admin', icon: Shield, label: 'Gerenciar Times' },
  { to: '/campanhas', icon: Megaphone, label: 'Campanhas' },
  { to: '/instancias', icon: Smartphone, label: 'Instâncias' },
  { to: '/configuracoes', icon: Settings, label: 'Configurações' },
];

export function Sidebar() {
  return (
    <aside className="w-64 bg-surface border-r border-surface-light flex flex-col">
      <div className="p-6 border-b border-surface-light">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">OmniCRM</h1>
            <p className="text-xs text-gray-400">AI Powered</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive 
                  ? 'bg-primary/20 text-primary' 
                  : 'text-gray-400 hover:bg-surface-light hover:text-white'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span className="font-medium">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-surface-light">
        <div className="bg-gradient-to-r from-primary/20 to-secondary/20 rounded-lg p-4">
          <p className="text-xs text-gray-400 mb-2">CÉREBRO</p>
          <p className="text-sm font-medium">Orquestrador Ativo</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-xs text-gray-400">4 agentes online</span>
          </div>
        </div>
      </div>
    </aside>
  );
}