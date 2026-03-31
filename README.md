# OmniCRM AI - CRM Omnichannel com Multi-Agentes IA

Sistema completo de CRM com múltiplos agentes de IA operando automaticamente via Evolution API.

## 🚀 Quick Start

### 1. Iniciar os serviços principais (Docker)

```bash
# Iniciar PostgreSQL e Redis
docker-compose up -d postgres redis
```

### 2. Configurar o banco de dados

```bash
# Copiar arquivo de exemplo
cp packages/backend/.env.example packages/backend/.env

# Ajustar DATABASE_URL no .env se necessário
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/omnicrm"

# Gerar Prisma Client e criar tabelas
cd packages/backend
npm install
npx prisma generate
npx prisma db push
```

### 3. Iniciar a Evolution API (WhatsApp)

```bash
# Via Docker
docker-compose up -d evolution

# Ou manualmente (Node.js)
cd evolution-api
npm install
npm start
```

### 4. Iniciar o Backend

```bash
cd packages/backend
npm run dev
```

### 5. Iniciar o Frontend

```bash
cd packages/frontend
npm install
npm run dev
```

### 6. Acessar o sistema

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001

---

## 📋 Pré-requisitos

- Node.js 18+
- Docker e Docker Compose
- PostgreSQL 14+
- Redis 7+

---

## 🔧 Configuração

### Variáveis de Ambiente (packages/backend/.env)

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/omnicrm"

# Redis
REDIS_URL="redis://localhost:6379"

# Evolution API
EVOLUTION_API_URL="http://localhost:8080"
EVOLUTION_API_KEY="omnicrm_secret_key"

# IA (escolha um)
OPENAI_API_KEY="sk-..."
# ou
ANTHROPIC_API_KEY="sk-ant-..."
```

---

## 🤖 Agentes IA

| Agente | Função | Intervalo |
|--------|--------|-----------|
| **CÉREBRO** | Orquestrador central | - |
| **Prospecção** | Qualifica leads automaticamente | 5 min |
| **Enriquecimento** | Amplia dados firmográficos | 10 min |
| **Marketing** | Campanhas de nutrição | 15 min |
| **Comercial** | Fechamento de vendas | 5 min |

---

## 📱 Evolution API

### Criar Instância WhatsApp

1. Acesse a página **Instâncias** no painel
2. Clique em **Criar Nova Instância**
3. Digite um nome (ex: `omnicrm-principal`)
4. Clique em **Conectar** para gerar o QR Code
5. Escaneie com o WhatsApp (Configurações > Aparelho conectado)

### Endpoints da API

- `POST /api/evolution/criar` - Criar instância
- `GET /api/evolution/conectar/:name` - Gerar QR Code
- `GET /api/evolution/status/:name` - Verificar status
- `POST /api/evolution/enviar` - Enviar mensagem
- `DELETE /api/evolution/instancia/:name` - Deletar instância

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
```

---

## 📁 Estrutura do Projeto

```
├── docker-compose.yml          # Docker services (Postgres, Redis, Evolution)
├── packages/
│   ├── backend/
│   │   ├── prisma/schema.prisma # Banco de dados
│   │   └── src/
│   │       ├── agents/          # Agentes IA
│   │       ├── routes/          # API REST
│   │       ├── lib/             # Serviços (Evolution, AI)
│   │       └── index.ts         # Servidor
│   │
│   └── frontend/
│       └── src/
│           ├── pages/           # Páginas React
│           └── components/      # Componentes
```

---

## 📄 Licença

MIT