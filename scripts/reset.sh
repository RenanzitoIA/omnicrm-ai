#!/bin/bash

echo "========================================"
echo "⚠️  OmniCRM AI - RESET COMPLETO"
echo "========================================"

read -p "Isso vai excluir TODOS os dados. Continuar? (sim/não): " confirm

if [ "$confirm" != "sim" ]; then
    echo "Operação cancelada."
    exit 0
fi

echo ""
echo "⏳ Parando serviços..."
docker compose down -v

echo ""
echo "⏳ Removendo dados..."
rm -rf packages/frontend/dist
rm -rf packages/backend/dist
rm -rf node_modules
rm -rf packages/*/node_modules
rm -rf packages/*/dist

echo ""
echo "⏳ Removendo backups..."
rm -rf backups

echo ""
echo "========================================"
echo "✅ Reset concluído!"
echo "========================================"
echo ""
echo "Execute 'bash scripts/setup.sh' para começar novamente."