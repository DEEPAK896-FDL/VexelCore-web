# VexelCore Frontend

Developer run notes for the VexelCore web application. See the [root README](../README.md) for architecture, screenshots, and full documentation.

## Commands

```bash
npm install       # Install dependencies
npm run dev       # Start Vite dev server
npm run build     # Type-check and build production bundle to dist/
npm run preview   # Preview production build
npm test          # Run Vitest unit tests
npm run lint      # Run ESLint
npm run typecheck # Run TypeScript check
```

## Environment Variables

Copy `.env.example` to `.env`:

- `VITE_API_MODE`: `mock` (default) or `live`
- `VITE_API_URL`: Backend base URL when `VITE_API_MODE=live`
