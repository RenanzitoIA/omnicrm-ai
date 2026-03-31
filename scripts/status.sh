#!/bin/bash

echo "========================================"
echo "📊 OmniCRM AI - Status dos Serviços"
echo "========================================"

echo ""
echo "=== Containers Docker ==="
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}" | grep -E "omnicrm|postgres|redis|evolution"

echo ""
echo "=== Volumes ==="
docker volume ls | grep omnicrm