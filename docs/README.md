# Documentation

Complete documentation for the M33 Foundation Project.

## Getting Started

👉 **Start here**: [BACKUP.md](BACKUP.md) - Essential backup and deployment workflow

## Documentation Files

### [BACKUP.md](BACKUP.md)
**Complete backup and recovery guide**

Learn how to:
- Save your work frequently with quick backups
- Deploy safely with automatic backups
- Recover from problems
- Set up convenient shortcuts

**This is the most important doc - read this first!**

### [DEPLOYMENT.md](DEPLOYMENT.md)
**Server deployment technical details**

Covers:
- Server information and paths
- Manual deployment steps
- Service management commands
- Backup locations and retention
- Emergency recovery procedures

### [WORKFLOW.md](WORKFLOW.md)
**Development workflow reference**

Includes:
- Recommended backup strategy
- Step-by-step manual workflow
- Quick command reference
- Best practices
- Alternative approaches

## Quick Commands

```bash
# Save your work
./scripts/save.sh "Description of changes"

# Deploy to server (includes automatic backups)
./scripts/deploy.sh

# Check service status
ssh m@172.233.158.142 'sudo systemctl status visionflow'

# View backups
ls -lht ~/backups/foundation/
```

## Setting Up Aliases

For convenience, set up shortcuts:

```bash
./scripts/setup-aliases.sh
source ~/.zshrc
```

Then use:
- `fsave "message"` - Quick save
- `fdeploy` - Deploy
- `fstatus` - Check status
- `flogs` - Watch logs
- `fcd` - Jump to project
- `fssh` - SSH to server

## Need Help?

1. Check [BACKUP.md](BACKUP.md) for common scenarios
2. Look at the troubleshooting sections in each doc
3. Check service logs: `ssh m@172.233.158.142 'sudo journalctl -u visionflow -n 50'`
