#!/bin/bash
# Deployment script for foundation project

# Configuration
SERVER="m@172.233.158.142"
REMOTE_DIR="~/projects/foundation"
LOCAL_DIR="/Users/mikee/projects/foundation"

echo "═══════════════════════════════════════════════════"
echo "Foundation Project Deployment"
echo "═══════════════════════════════════════════════════"

# Step 0: Create local backup
echo ""
echo "Step 0: Creating local backup..."
LOCAL_BACKUP_DIR="$HOME/backups/foundation"
mkdir -p "$LOCAL_BACKUP_DIR"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
cd "$(dirname "$LOCAL_DIR")" || exit 1
tar -czf "$LOCAL_BACKUP_DIR/foundation-backup-${TIMESTAMP}.tar.gz" \
    --exclude='node_modules' \
    --exclude='dist' \
    --exclude='.DS_Store' \
    --exclude='.git' \
    foundation

if [ $? -eq 0 ]; then
    echo "✓ Local backup created: $LOCAL_BACKUP_DIR/foundation-backup-${TIMESTAMP}.tar.gz"
    ls -lh "$LOCAL_BACKUP_DIR/foundation-backup-${TIMESTAMP}.tar.gz"
else
    echo "✗ Local backup failed!"
    read -p "Continue anyway? (yes/no): " -r CONTINUE
    if [ "$CONTINUE" != "yes" ]; then
        exit 1
    fi
fi

# Step 1: Create backup on server
echo ""
echo "Step 1: Creating backup on server..."
ssh $SERVER "bash ~/projects/foundation/scripts/backup.sh"

if [ $? -ne 0 ]; then
    echo "✗ Backup failed! Aborting deployment."
    exit 1
fi

# Step 2: Sync files to server
echo ""
echo "Step 2: Syncing files to server..."
rsync -avz --delete \
    --exclude 'node_modules' \
    --exclude '.DS_Store' \
    --exclude 'dist' \
    --exclude '.env' \
    --exclude '.git' \
    "$LOCAL_DIR/" "$SERVER:$REMOTE_DIR/"

if [ $? -ne 0 ]; then
    echo "✗ File sync failed! Aborting deployment."
    exit 1
fi

# Step 3: Install dependencies and build
echo ""
echo "Step 3: Installing dependencies and building..."
ssh $SERVER "cd $REMOTE_DIR && npm install && npm run build"

if [ $? -ne 0 ]; then
    echo "✗ Build failed! Check the server logs."
    exit 1
fi

# Step 4: Restart service
echo ""
echo "Step 4: Restarting visionflow service..."
ssh $SERVER "sudo systemctl restart visionflow && sleep 2 && sudo systemctl status visionflow"

if [ $? -eq 0 ]; then
    echo ""
    echo "═══════════════════════════════════════════════════"
    echo "✓ Deployment completed successfully!"
    echo "═══════════════════════════════════════════════════"
else
    echo ""
    echo "✗ Service restart failed! Check server status."
    exit 1
fi
