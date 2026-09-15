# SECUREGUARD Frontend

This is the **Frontend** portion of the SECUREGUARD monorepo, extracted for independent GitHub repository / PR workflow.

## Contents
- `apps/web` - React + Vite + Tailwind SPA (dashboards, pages, auth, etc.)
- `packages/ui` - Shared UI component library
- `packages/types` - Shared TypeScript types/DTOs
- `packages/config` - Shared configuration
- `packages/utilities` - Shared utilities (CVSS, risk, etc.)
- `packages/validation` - Zod schemas
- `docs/pull-requests` - Frontend-related PRs (UI library + all React pages/components)

## Quick Start
```bash
npm install
npm run dev
```

## Lines of Code
```bash
npm run loc
```

## Reconstructing Full Monorepo
Copy the contents of this `frontend/` folder together with `backend/` and `database/` folders into a single root. The directory structure (apps/, packages/, services/, data/) will reconstruct the original monorepo correctly.
