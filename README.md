# Library Monorepo

This repository contains:

- `library-web`: Vue 3 + TypeScript app (Vite)
- `library-service`: Go HTTP API service

## Prerequisites
- Node.js 20+
- npm or pnpm
- Go 1.22+

## Quick start

### Web
```bash
cd library-web
npm install
npm run dev
```

### Service
```bash
cd library-service
make run
```

## Common tasks

### Web
- Lint: `npm run lint`
- Test: `npm test`
- Build: `npm run build`

### Service
- Build: `make build`
- Test: `make test`
- Lint: `make lint` (requires golangci-lint)
