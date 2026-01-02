#!/bin/bash
# Backup script for foundation project

# Configuration
BACKUP_DIR="$HOME/backups/foundation"
PROJECT_DIR="$HOME/projects/foundation"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_FILE="foundation-backup-${TIMESTAMP}.tar.gz"

# Create backup directory if it doesn't exist
mkdir -p "$BACKUP_DIR"

# Create backup
echo "Creating backup: $BACKUP_FILE"
cd "$HOME/projects" || exit 1
tar -czf "$BACKUP_DIR/$BACKUP_FILE" \
    --exclude='node_modules' \
    --exclude='dist' \
    --exclude='.DS_Store' \
    foundation

if [ $? -eq 0 ]; then
    echo "✓ Backup created successfully: $BACKUP_DIR/$BACKUP_FILE"
    
    # Show backup size
    ls -lh "$BACKUP_DIR/$BACKUP_FILE"
    
    # Keep only last 10 backups
    echo "Cleaning up old backups (keeping last 10)..."
    cd "$BACKUP_DIR" || exit 1
    ls -t foundation-backup-*.tar.gz | tail -n +11 | xargs -r rm
    
    echo "Current backups:"
    ls -lht foundation-backup-*.tar.gz | head -10
else
    echo "✗ Backup failed!"
    exit 1
fi
