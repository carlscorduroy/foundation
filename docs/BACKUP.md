# Backup & Recovery Guide

## Why We Need Routine Backups

This guide was created after a lengthy recovery process when the server version had errors and style issues. To prevent this from happening again, we've set up an automated backup system.

## Quick Start

### Daily Workflow: Save Often
Every time you make meaningful changes:

```bash
cd /Users/mikee/projects/foundation
./scripts/save.sh "Description of what you changed"
```

Example:
```bash
./scripts/save.sh "Fixed header styling"
./scripts/save.sh "Added new feature filter"
./scripts/save.sh "Updated API endpoints"
```

This takes ~1 second and keeps your last 20 saves automatically.

### When Ready to Deploy
```bash
cd /Users/mikee/projects/foundation
./scripts/deploy.sh
```

This single command automatically:
1. ✅ Creates a local backup
2. ✅ Creates a server backup
3. ✅ Syncs your code to the server
4. ✅ Installs dependencies and builds
5. ✅ Restarts the service

**You don't need to manually backup before deploying!**

## Optional: Convenient Aliases

Set up once for easier access:

```bash
cd /Users/mikee/projects/foundation
./scripts/setup-aliases.sh
source ~/.zshrc
```

Then from anywhere:
```bash
fsave "my changes"     # Quick save
fdeploy                # Full deployment
fstatus                # Check service status
flogs                  # Watch logs
fcd                    # Jump to project directory
fssh                   # SSH to server
```

## Backup Locations

### Local Backups
**Location**: `~/backups/foundation/`

- `foundation-save-*.tar.gz` - Quick saves (last 20 kept)
- `foundation-backup-*.tar.gz` - Full backups from deployments (last 10 kept)
- `save.log` - Log of all your save messages

View backups:
```bash
ls -lht ~/backups/foundation/
```

### Server Backups
**Location**: `m@172.233.158.142:~/backups/foundation/`

- `foundation-backup-*.tar.gz` - Server backups (last 10 kept)

View backups:
```bash
ssh m@172.233.158.142 'ls -lht ~/backups/foundation/'
```

## Emergency Recovery

### If You Need to Restore on Server

1. SSH to server:
```bash
ssh m@172.233.158.142
```

2. Run restore script:
```bash
cd ~/projects/foundation
./scripts/restore.sh
```

3. Follow the prompts to select which backup to restore

### If You Need to Restore from Local Backup

1. Find the backup you want:
```bash
ls -lht ~/backups/foundation/
```

2. Extract locally to inspect:
```bash
cd ~/backups/foundation
tar -xzf foundation-save-YYYYMMDD-HHMMSS.tar.gz
```

3. Or push directly to server:
```bash
scp ~/backups/foundation/foundation-save-YYYYMMDD-HHMMSS.tar.gz m@172.233.158.142:~/
```

## Manual Backup (If Needed)

### Create Local Backup
```bash
cd /Users/mikee/projects/foundation
./scripts/save.sh "Manual backup before big change"
```

### Create Server Backup
```bash
ssh m@172.233.158.142 'cd projects/foundation && ./scripts/backup.sh'
```

## Backup What's Included

Backups include:
- All source code (`src/`)
- Configuration files (`.env.example`, `package.json`, etc.)
- Scripts (`scripts/`)
- Public assets (`public/`)
- Documentation (`docs/`, `*.md`)

Backups exclude:
- `node_modules/` (can be reinstalled)
- `dist/` (can be rebuilt)
- `.DS_Store` (macOS temp files)
- `.git/` (version control)

## Automated Server Backups (Optional)

To set up daily automated backups on the server:

```bash
ssh m@172.233.158.142
cd ~/projects/foundation
./scripts/setup-auto-backup.sh
```

This creates a cron job that backs up the server every day at 2 AM.

## Best Practices

1. **Save frequently** - After every meaningful change, not just before deploying
2. **Use descriptive messages** - `./scripts/save.sh "Added user authentication"` not just `./scripts/save.sh`
3. **Test locally first** - Run `npm run build` locally before deploying
4. **Check after deploying** - Run `fstatus` to verify the service is running
5. **Keep local backups** - Don't delete old backups manually; automatic retention handles this

## Backup Timeline

This is what a typical day looks like:

```bash
# Morning: Start working
fsave "Starting work on header redesign"

# Mid-morning: Made progress
fsave "Header logo and styling updated"

# Before lunch: Feature complete
fsave "Header redesign complete, tested locally"

# After lunch: Ready to deploy
fdeploy
# This automatically creates both local and server backups
```

## Troubleshooting

### "Backup failed!"
- Check disk space: `df -h`
- Check permissions on `~/backups/foundation/`
- Verify you're in the project directory

### "Deploy script can't connect to server"
- Check SSH connection: `ssh m@172.233.158.142`
- Verify server is accessible
- Check your SSH key permissions

### "Service won't restart"
- Check logs: `flogs` or `ssh m@172.233.158.142 'sudo journalctl -u visionflow -n 50'`
- Verify build succeeded
- Try manual restart: `ssh m@172.233.158.142 'sudo systemctl restart visionflow'`

## Recovery Story

**What happened**: The Linode server had errors and style issues. The local laptop version was working correctly. We needed to replace the server version with the local version.

**How we recovered**:
1. Created backup of broken server version
2. Synced local working code to server
3. Rebuilt and restarted the service

**How to prevent**: Follow this backup guide! Save often, deploy with confidence.
