# Development Workflow Guide

## Recommended Backup Strategy

To avoid lengthy recoveries like we just experienced, follow this workflow:

### 1. Quick Saves During Development
Every time you make significant changes locally:

```bash
./scripts/save.sh "Added new feature X"
```

This creates a timestamped backup with a message (like git commits, but simpler). Keeps the last 20 saves automatically.

### 2. Deploy to Server
When ready to deploy your changes:

```bash
./scripts/deploy.sh
```

This automatically:
- ✅ Creates a local backup
- ✅ Creates a server backup
- ✅ Syncs your code
- ✅ Builds on server
- ✅ Restarts the service

**No need to manually backup before deploying!**

### 3. Alternative: Manual Workflow

If you prefer step-by-step control:

```bash
# 1. Save locally first
./scripts/save.sh "About to deploy feature X"

# 2. Build locally (optional, to test)
npm run build

# 3. Backup server
ssh m@172.233.158.142 'cd projects/foundation && ./scripts/backup.sh'

# 4. Sync files
rsync -avz --delete \
  --exclude 'node_modules' \
  --exclude '.DS_Store' \
  --exclude 'dist' \
  --exclude '.env' \
  /Users/mikee/projects/foundation/ \
  m@172.233.158.142:~/projects/foundation/

# 5. Build on server
ssh m@172.233.158.142 'cd projects/foundation && npm install && npm run build'

# 6. Restart service
ssh m@172.233.158.142 'sudo systemctl restart visionflow'
```

## Quick Reference

### Save your work
```bash
./scripts/save.sh "Fixed header styling"
```

### Deploy everything
```bash
./scripts/deploy.sh
```

### Check backups
```bash
# Local backups
ls -lht ~/backups/foundation/

# Server backups
ssh m@172.233.158.142 'ls -lht ~/backups/foundation/'
```

### Restore if needed
```bash
# On server
ssh m@172.233.158.142
cd ~/projects/foundation
./scripts/restore.sh
```

## Best Practices

1. **Save frequently** - Run `./scripts/save.sh` after every meaningful change
2. **Test locally first** - Run `npm run build` locally before deploying
3. **Deploy with confidence** - `./scripts/deploy.sh` handles all backups automatically
4. **Check the service** - After deploying, verify: `ssh m@172.233.158.142 'sudo systemctl status visionflow'`

## Backup Locations

- **Local backups**: `~/backups/foundation/`
- **Server backups**: `m@172.233.158.142:~/backups/foundation/`
- **Auto-retention**: Last 10 server backups, last 20 local saves

## Emergency Recovery

If something goes wrong:

1. Check recent backups: `ls -lht ~/backups/foundation/`
2. Restore on server: `ssh m@172.233.158.142 'cd projects/foundation && ./scripts/restore.sh'`
3. Or copy from local: `rsync -avz ~/backups/foundation/foundation-backup-YYYYMMDD-HHMMSS.tar.gz m@172.233.158.142:~/`
