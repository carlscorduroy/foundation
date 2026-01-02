# M33 Foundation Project

Phases → Features → Foundations

A React + Vite application for visualizing and tracking the M33 Vision Foundation project dependencies and phases.

## Quick Start

### Development
```bash
npm install
npm run dev
```

### Deploy to Server
```bash
./scripts/deploy.sh
```

See [docs/BACKUP.md](docs/BACKUP.md) for complete backup and deployment workflow.

## Documentation

- **[BACKUP.md](docs/BACKUP.md)** - Backup & recovery guide (start here!)
- **[DEPLOYMENT.md](docs/DEPLOYMENT.md)** - Server deployment details
- **[WORKFLOW.md](docs/WORKFLOW.md)** - Development workflow reference

## Project Structure

- `src/` - React application source code
- `public/` - Static assets
- `scripts/` - Deployment and backup scripts
- `docs/` - Documentation
- `server.js` - Express backend for Airtable API

## Server

- **URL**: http://172.233.158.142/
- **Credentials**: See `~/foundations-credentials.txt` on server
- **Service**: `visionflow.service` (systemd)

## Tech Stack

- React 19 + Vite
- Express.js backend
- Airtable API integration
- Deployed on Linode
