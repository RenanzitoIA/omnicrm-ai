#!/bin/bash

# OmniCRM AI - Script de Setup Inicial
# Execute: bash scripts/setup.sh

set -e

echo "========================================"
echo "🚀 OmniCRM AI - Setup Inicial"
echo "========================================"

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "\n${YELLOW}1. Verificando Docker...${NC}"
if ! command -v docker &> /dev/null; then
    echo "❌ Docker não encontrado. Instale o Docker primeiro."
    exit 1
fi
echo -e "${GREEN}✓ Docker instalado${NC}"

echo -e "\n${YELLOW}2. Verificando Docker Compose...${NC}"
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose não encontrado."
    exit 1
fi
echo -e "${GREEN}✓ Docker Compose instalado${NC}"

echo -e "\n${YELLOW}3. Verificando variáveis de ambiente...${NC}"
if [ ! -f packages/backend/.env ]; then
    echo "⚠️ Arquivo .env não encontrado. Criando..."
    cp packages/backend/.env.example packages/backend/.env 2>/dev/null || true
    echo -e "${YELLOW}⚠️ Por favor, configure o arquivo .env com suas API keys${NC}"
else
    echo -e "${GREEN}✓ .env encontrado${NC}"
fi

echo -e "\n${YELLOW}4. Iniciando serviços Docker...${NC}"
docker compose up -d

echo -e "\n${YELLOW}5. Aguardando PostgreSQL...${NC}"
sleep 5

until docker exec omnicrm-postgres pg_isready -U postgres > /dev/null 2>&1; do
    echo -n "."
    sleep 2
done
echo -e "\n${GREEN}✓ PostgreSQL pronto${NC}"

echo -e "\n${YELLOW}6. Gerando Prisma Client...${NC}"
cd packages/backend
npm install --legacy-peer-deps 2>/dev/null || true
npx prisma generate

echo -e "\n${YELLOW}7. Sincronizando banco de dados...${NC}"
npx prisma db push

echo -e "\n${YELLOW}8. Compilando backend...${NC}"
npm run build

echo -e "\n${YELLOW}9. Compilando frontend...${NC}"
cd ../frontend
npm install --legacy-peer-deps 2>/dev/null || true
npm run build

echo -e "\n========================================"
echo -e "${GREEN}✅ Setup concluído com sucesso!${NC}"
echo "========================================"
echo ""
echo "Próximos passos:"
echo "1. Configure as API keys em packages/backend/.env"
echo "2. Execute: bash scripts/start.sh"
echo "3. Acesse: http://localhost:5173"