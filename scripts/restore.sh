#!/bin/bash
# Restore script for foundation project

# Configuration
BACKUP_DIR="$HOME/backups/foundation"
PROJECT_DIR="$HOME/projects/foundation"

echo "Available backups:"
ls -lht "$BACKUP_DIR"/foundation-backup-*.tar.gz 2>/dev/null

if [ $? -ne 0 ]; then
    echo "No backups found in $BACKUP_DIR"
    exit 1
fi

echo ""
echo "Enter the backup filename to restore (or 'latest' for most recent):"
read -r BACKUP_CHOICE

if [ "$BACKUP_CHOICE" = "latest" ]; then
    BACKUP_FILE=$(ls -t "$BACKUP_DIR"/foundation-backup-*.tar.gz | head -1)
else
    BACKUP_FILE="$BACKUP_DIR/$BACKUP_CHOICE"
fi

if [ ! -f "$BACKUP_FILE" ]; then
    echo "✗ Backup file not found: $BACKUP_FILE"
    exit 1
fi

echo ""
echo "Selected backup: $BACKUP_FILE"
echo "This will replace $PROJECT_DIR with the backup."
echo "Current version will be backed up first."
echo ""
read -p "Continue? (yes/no): " -r CONFIRM

if [ "$CONFIRM" != "yes" ]; then
    echo "Restore cancelled."
    exit 0
fi

# Backup current version before restoring
echo ""
echo "Backing up current version..."
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
cd "$HOME/projects" || exit 1
tar -czf "$BACKUP_DIR/foundation-pre-restore-${TIMESTAMP}.tar.gz" \
    --exclude='node_modules' \
    --exclude='dist' \
    foundation

# Stop service
echo "Stopping visionflow service..."
sudo systemctl stop visionflow

# Remove current directory
echo "Removing current installation..."
rm -rf "$PROJECT_DIR"

# Extract backup
echo "Restoring from backup..."
cd "$HOME/projects" || exit 1
tar -xzf "$BACKUP_FILE"

# Reinstall dependencies
echo "Installing dependencies..."
cd "$PROJECT_DIR" || exit 1
npm install
npm run build

# Restart service
echo "Restarting visionflow service..."
sudo systemctl start visionflow
sleep 2
sudo systemctl status visionflow

echo ""
echo "✓ Restore completed!"
