# Deployment & Backup Guide

## Server Information
- **Server**: m@172.233.158.142 (Linode)
- **Project Path**: ~/projects/foundation
- **Service**: visionflow.service (systemd)
- **Backup Path**: ~/backups/foundation

## Quick Commands

### Deploy to Server
From your local machine:
```bash
./scripts/deploy.sh
```

This will:
1. Create a backup on the server
2. Sync local files to server (excluding node_modules, .env, dist)
3. Install dependencies and build
4. Restart the visionflow service

### Create Manual Backup
On the server:
```bash
ssh m@172.233.158.142
cd ~/projects/foundation
./scripts/backup.sh
```

### Restore from Backup
On the server:
```bash
ssh m@172.233.158.142
cd ~/projects/foundation
./scripts/restore.sh
```
Follow the prompts to select which backup to restore.

## Manual Deployment Steps

If you need to deploy manually:

```bash
# 1. Create backup on server
ssh m@172.233.158.142 'cd projects/foundation && ./scripts/backup.sh'

# 2. Sync files
rsync -avz --delete \
  --exclude 'node_modules' \
  --exclude '.DS_Store' \
  --exclude 'dist' \
  --exclude '.env' \
  /Users/mikee/projects/foundation/ \
  m@172.233.158.142:~/projects/foundation/

# 3. Build on server
ssh m@172.233.158.142 'cd projects/foundation && npm install && npm run build'

# 4. Restart service
ssh m@172.233.158.142 'sudo systemctl restart visionflow'
```

## Backup Management

- Backups are stored in `~/backups/foundation/` on the server
- Automatic cleanup keeps the last 10 backups
- Backups exclude `node_modules` and `dist` folders
- Format: `foundation-backup-YYYYMMDD-HHMMSS.tar.gz`

### Setup Automated Daily Backups
On the server, run:
```bash
cd ~/projects/foundation
./scripts/setup-auto-backup.sh
```
This sets up a cron job to automatically backup every day at 2 AM.

### List All Backups
```bash
ssh m@172.233.158.142 'ls -lht ~/backups/foundation/'
```

### Download a Backup
```bash
scp m@172.233.158.142:~/backups/foundation/foundation-backup-YYYYMMDD-HHMMSS.tar.gz .
```

## Service Management

### Check Service Status
```bash
ssh m@172.233.158.142 'sudo systemctl status visionflow'
```

### View Logs
```bash
ssh m@172.233.158.142 'sudo journalctl -u visionflow -f'
```

### Restart Service
```bash
ssh m@172.233.158.142 'sudo systemctl restart visionflow'
```

## Important Notes

1. **Environment Variables**: The `.env` file is NOT synced automatically. If you need to update it:
   ```bash
   scp .env m@172.233.158.142:~/projects/foundation/.env
   ```

2. **First-Time Setup**: If deploying to a new server, you'll need to:
   - Copy the `.env` file
   - Set up the systemd service
   - Configure nginx (if applicable)

3. **Rollback**: If deployment fails, use `restore.sh` to revert to the last working version.
