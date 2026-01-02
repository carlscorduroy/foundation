#!/bin/bash
# Setup automated backups via cron

CRON_SCHEDULE="0 2 * * *"  # 2 AM daily
BACKUP_SCRIPT="$HOME/projects/foundation/scripts/backup.sh"

echo "Setting up automated backups..."
echo "Schedule: Daily at 2:00 AM"
echo "Script: $BACKUP_SCRIPT"
echo ""

# Check if cron job already exists
if crontab -l 2>/dev/null | grep -q "$BACKUP_SCRIPT"; then
    echo "⚠️  Backup cron job already exists:"
    crontab -l | grep "$BACKUP_SCRIPT"
    echo ""
    read -p "Replace existing cron job? (yes/no): " -r REPLACE
    
    if [ "$REPLACE" != "yes" ]; then
        echo "Setup cancelled."
        exit 0
    fi
    
    # Remove old cron job
    crontab -l | grep -v "$BACKUP_SCRIPT" | crontab -
fi

# Add new cron job
(crontab -l 2>/dev/null; echo "$CRON_SCHEDULE $BACKUP_SCRIPT >> $HOME/backups/foundation/backup.log 2>&1") | crontab -

if [ $? -eq 0 ]; then
    echo ""
    echo "✓ Automated backup configured successfully!"
    echo ""
    echo "Current cron jobs:"
    crontab -l | grep -v "^#"
    echo ""
    echo "Logs will be written to: $HOME/backups/foundation/backup.log"
else
    echo "✗ Failed to configure cron job"
    exit 1
fi
