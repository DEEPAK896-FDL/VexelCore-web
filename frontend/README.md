# VexelCore Frontend

On-device payment security SDK product site & interactive prototype built with Vite, React, TypeScript, and Tailwind CSS.

## Local Development

```bash
npm install
npm run dev
```

## Quality Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
```

## Environment Variables

Copy `.env.example` to `.env`:

- `VITE_API_MODE`: `mock` (default) or `live`
- `VITE_API_URL`: Backend base URL when `VITE_API_MODE=live` (unused in `mock` mode)

## Deploying to Vercel

- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **SPA Routing**: Configured via `vercel.json`
- **Environment Variables**: `VITE_API_MODE=mock` (or `live` with `VITE_API_URL` set)
