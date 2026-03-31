#!/bin/bash

echo "========================================"
echo "🚀 OmniCRM AI - Iniciando Serviços"
echo "========================================"

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "\n${YELLOW}Iniciando Docker Compose...${NC}"
docker compose up -d

echo -e "\n${YELLOW}Aguardando serviços ficarem prontos...${NC}"

echo -n "PostgreSQL: "
until docker exec omnicrm-postgres pg_isready -U postgres > /dev/null 2>&1; do
    echo -n "."
    sleep 2
done
echo -e "${GREEN}✓${NC}"

echo -n "Redis: "
until docker exec omnicrm-redis redis-cli ping > /dev/null 2>&1; do
    echo -n "."
    sleep 2
done
echo -e "${GREEN}✓${NC}"

echo -n "Evolution API: "
until curl -s http://localhost:8080 > /dev/null 2>&1; do
    echo -n "."
    sleep 2
done
echo -e "${GREEN}✓${NC}"

echo -e "\n========================================"
echo -e "${GREEN}✅ Todos os serviços iniciados!${NC}"
echo "========================================"
echo ""
echo "Serviços disponíveis:"
echo "  • Frontend:  http://localhost:5173"
echo "  • Backend:   http://localhost:3001"
echo "  • Evolution: http://localhost:8080"
echo "  • PostgreSQL: localhost:5432"
echo "  • Redis:      localhost:6379"