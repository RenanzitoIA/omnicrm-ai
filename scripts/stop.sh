#!/bin/bash

echo "========================================"
echo "🛑 OmniCRM AI - Parando Serviços"
echo "========================================"

docker compose down

echo -e "\n✅ Serviços parados!"
echo "Dados foram preservados nos volumes."