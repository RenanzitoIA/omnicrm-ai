#!/bin/bash

BACKUP_DIR="backups"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

echo "========================================"
echo "💾 OmniCRM AI - Backup do Banco de Dados"
echo "========================================"

docker exec omnicrm-postgres pg_dump -U postgres omnicrm > "$BACKUP_DIR/omnicrm_$DATE.sql"

gzip "$BACKUP_DIR/omnicrm_$DATE.sql"

echo ""
echo "✅ Backup criado: $BACKUP_DIR/omnicrm_$DATE.sql.gz"

cd $BACKUP_DIR
ls -t | tail -n +8 | xargs -r rm

echo ""
echo "📁 Backups disponíveis:"
ls -lh *.sql.gz 2>/dev/null || echo "Nenhum backup encontrado"