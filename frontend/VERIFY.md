# VexelCore Frontend — Verification Report

## Automated Quality Gates

| Check | Command | Result | Details |
| --- | --- | --- | --- |
| Unit Tests | `npm test` (`vitest run`) | **PASSED** (5 files, 15/15 tests) | `compositeRisk.test.ts`, `rulesEngine.test.ts`, `mockApi.test.ts`, `authStore.test.ts`, `requireAuth.test.tsx`. |
| Linter | `npm run lint` (`eslint .`) | **PASSED** (0 errors, 1 warning) | `@typescript-eslint/no-explicit-any: error` enforced; 1 React Compiler warning on `react-hook-form` `watch()` in `SignupPage.tsx`. |
| Typecheck | `npm run typecheck` (`tsc --noEmit`) | **PASSED** (0 errors) | `strict: true`, `noImplicitAny: true`. |
| Production Build | `npm run build` (`tsc -b && vite build`) | **PASSED** (built in 11.30s) | `transformers-runtime` isolated in its own lazy chunk (`dist/assets/transformers-runtime-*.js`); landing sections below the fold lazy-loaded. |

## Browser Smoke Verification (Playwright Chromium)

Executed against `vite preview --port 4173 --host 127.0.0.1` across **15 routes** (`/` , `/docs`, `/trust`, `/evidence`, `/roi`, `/pilot`, `/login`, `/signup`, `/does-not-exist`, `/app`, `/app/scanner`, `/app/simulator`, `/app/soc`, `/app/integration`, `/app/settings`) at **375px**, **768px**, and **1440px**:

| Check | Result |
| --- | --- |
| Console & uncaught page errors | **0** |
| Horizontal overflows (`scrollWidth > innerWidth`) | **0** |
| `transformers-runtime` loaded on `/` | **false** (lazy-loaded only when scanner runs with local ONNX model) |
| Screenshots | Saved to `frontend/verify-screenshots/` |
