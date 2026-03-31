import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Leads } from './pages/Leads';
import { Conversas } from './pages/Conversas';
import { Agentes } from './pages/Agentes';
import { AgentesPage } from './pages/AgentesAdmin';
import { Campanhas } from './pages/Campanhas';
import { Instancias } from './pages/Instancias';
import { Configuracoes } from './pages/Configuracoes';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="leads" element={<Leads />} />
          <Route path="conversas" element={<Conversas />} />
          <Route path="agentes" element={<Agentes />} />
          <Route path="agentes/admin" element={<AgentesPage />} />
          <Route path="campanhas" element={<Campanhas />} />
          <Route path="instancias" element={<Instancias />} />
          <Route path="configuracoes" element={<Configuracoes />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}