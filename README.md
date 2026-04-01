# OmniCRM AI - CRM Omnichannel com Multi-Agentes IA

Sistema completo de CRM com 8 agentes de IA especializados operando automaticamente, integrando marketing, vendas e pós-venda em um único pipeline.

## 🚀 Quick Start

### 1. Iniciar os serviços principais (Docker)

```bash
docker-compose up -d postgres redis
```

### 2. Configurar o banco de dados

```bash
cp packages/backend/.env.example packages/backend/.env
cd packages/backend
npm install
npx prisma generate
npx prisma db push
```

### 3. Iniciar o Backend

```bash
cd packages/backend
npm run dev
```

### 4. Iniciar o Frontend

```bash
cd packages/frontend
npm install
npm run dev
```

### 5. Acessar o sistema

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Evolution API**: http://localhost:8080

---

## 🤖 8 AI Agents Especializados

Cada agente de IA trabalha para agilizar decisões, garantir que o time foque nos leads certos e acelerar a entrega de valor.

| # | Agente | Função | Atividades Automatizadas |
|---|--------|--------|-------------------------|
| 1 | 🌱 **Nutrição de Leads** | Enriquece dados de empresa e contato | Consolidação de leads duplicados, atualização de campos faltantes, extração de dados externos |
| 2 | 🎯 **Lead Scoring** | Pontua leads conforme ICP e comportamento | Cálculo de score de fit, engajamento e intenção. Identificação de leads prontos para contato |
| 3 | 📋 **Proposta Comercial** | Gera e envia propostas automaticamente | Propostas personalizadas, validação de condições comerciais, cross-sell, assinatura digital |
| 4 | 🧭 **Copiloto de Vendas** | Auxilia SDR com contexto e sugestões | Resumos de histórico, scripts personalizados, preenchimento automático de CRM |
| 5 | 📅 **Atividades e Follow-ups** | Garante cumprimento de etapas e prazos | Criação de tarefas, lembretes automáticos, alertas de SLA, dashboards em tempo real |
| 6 | 🎓 **Coaching** | Avalia interações e oferece feedbacks | Análise de mensagens, recomendações de comunicação, sugestão de respostas rápidas |
| 7 | 🤝 **Copiloto de Atendimento** | Prepara handoffs automáticos | Resumos de contexto, sugestão de cadência de contato, registro de observações |
| 8 | ✅ **Aprovações** | Gerencia validações e compliance | Validação de descontos, trilhas auditáveis, notificações de aprovação |

---

## 📊 Fluxo Integrado do Marketing ao Pós-Venda

### Passo 1 – Configuração e Personalização do Funil
- Monte seu pipeline comercial com etapas personalizadas (Reunião, Proposta, Negociação, Contrato, Ganho e Descarte)
- Configure regras de negócio, campos e automações em minutos, sem depender de TI
- Conecte canais como WhatsApp, e-mail e portais para centralizar a comunicação

### Passo 2 – Triagem Inteligente
- Os leads entram automaticamente via formulários, integrações e canais de marketing
- O **Agente de Nutrição** enriquece dados da empresa e do contato com informações de fontes internas e externas
- O pipeline é atualizado em tempo real, centralizando todos os leads em um único funil

### Passo 3 – Priorização Automática
- O **Agente de Lead Scoring** aplica critérios de ICP para pontuar cada lead
- Os leads com maior fit e intenção de compra são priorizados automaticamente
- A equipe visualiza em tempo real quem deve ser abordado primeiro

### Passo 4 – Abordagem com Contexto
- O **Agente Copiloto de Vendas** sugere mensagens personalizadas com base no histórico e perfil do lead
- Follow-ups e atualizações de status acontecem automaticamente
- O time atua apenas nos leads mais promissores

### Passo 5 – Aprendizado Contínuo
- O **Agente de Coaching** registra os resultados de cada abordagem
- As informações alimentam o modelo de scoring e ajustam automaticamente os critérios de qualificação
- O processo evolui continuamente, com mais precisão a cada ciclo

### Passo 6 – Automação das Propostas e Interações
- Acione o **Agente de Proposta Comercial** para gerar e enviar propostas automaticamente
- Valide políticas e condições comerciais com precisão e sem retrabalho
- Use o **Copiloto de Vendas** para sugerir as melhores abordagens e cadências de follow-up

### Passo 7 – Aprovações e Assinaturas Digitais
- Envolva gestores e áreas de apoio com aprovações automáticas e trilhas auditáveis
- Envie contratos para assinatura digital diretamente pelo pipeline
- Registre aprovações e assinaturas de forma centralizada, com total rastreabilidade

### Passo 8 – Fechamento e Onboarding do Cliente
- Ao marcar a oportunidade como Ganho, o CRM cria automaticamente o card de onboarding
- O **Copiloto de Atendimento** gera handoff automático com contexto completo
- Atualize dashboards e KPIs de conversão em tempo real, sem planilhas ou inputs manuais

---

## 📱 Multicanalidade Completa

- **WhatsApp** via Evolution API
- **E-mail** integrado
- **Voz** e chamadas
- **Portais** e formulários web
- Todos os canais em um só lugar

---

## 🛠️ Comandos Úteis

```bash
# Instalar todas as dependências
npm install

# Iniciar desenvolvimento (backend + frontend)
npm run dev

# Build para produção
npm run build

# Verificar banco
npx prisma studio

# Rodar ciclo completo dos agentes
npm run agents:run
```

---

## 📁 Estrutura do Projeto

```
├── docker-compose.yml              # Docker services (Postgres, Redis, Evolution)
├── packages/
│   ├── backend/
│   │   ├── prisma/schema.prisma    # Banco de dados
│   │   └── src/
│   │       ├── agents/             # 8 AI Agents especializados
│   │       │   ├── base.ts         # Classe base + Cerebro Orchestrator
│   │       │   ├── stages/
│   │       │   │   ├── 01-nutricao-leads.ts
│   │       │   │   ├── 02-lead-scoring.ts
│   │       │   │   ├── 03-proposta-comercial.ts
│   │       │   │   ├── 04-copiloto-vendas.ts
│   │       │   │   ├── 05-atividades-followups.ts
│   │       │   │   ├── 06-coaching.ts
│   │       │   │   ├── 07-copiloto-atendimento.ts
│   │       │   │   └── 08-aprovacoes.ts
│   │       │   └── index.ts        # Registro de todos os agentes
│   │       ├── routes/             # API REST
│   │       ├── lib/                # Serviços (Evolution, AI)
│   │       └── index.ts            # Servidor
│   │
│   └── frontend/
│       └── src/
│           ├── pages/              # Páginas React
│           └── components/         # Componentes
```

---

## 📄 Licença

MIT
