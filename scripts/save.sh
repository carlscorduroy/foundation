#!/bin/bash
# Quick save/backup script for local development

LOCAL_DIR="/Users/mikee/projects/foundation"
BACKUP_DIR="$HOME/backups/foundation"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)

# Optional commit message
MESSAGE="${1:-Quick save}"

echo "💾 Saving foundation project..."
echo "Message: $MESSAGE"
echo ""

# Create backup directory if needed
mkdir -p "$BACKUP_DIR"

# Create local backup
echo "Creating backup..."
cd "$(dirname "$LOCAL_DIR")" || exit 1
tar -czf "$BACKUP_DIR/foundation-save-${TIMESTAMP}.tar.gz" \
    --exclude='node_modules' \
    --exclude='dist' \
    --exclude='.DS_Store' \
    --exclude='.git' \
    foundation

if [ $? -eq 0 ]; then
    SIZE=$(ls -lh "$BACKUP_DIR/foundation-save-${TIMESTAMP}.tar.gz" | awk '{print $5}')
    echo "✓ Backup created: foundation-save-${TIMESTAMP}.tar.gz ($SIZE)"
    
    # Save message to log
    echo "$TIMESTAMP - $MESSAGE" >> "$BACKUP_DIR/save.log"
    
    # Keep only last 20 saves
    cd "$BACKUP_DIR" || exit 1
    ls -t foundation-save-*.tar.gz 2>/dev/null | tail -n +21 | xargs -r rm
    
    echo ""
    echo "Recent saves:"
    tail -5 "$BACKUP_DIR/save.log" 2>/dev/null || echo "(no previous saves)"
else
    echo "✗ Backup failed!"
    exit 1
fi
