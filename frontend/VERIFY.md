# VexelCore Frontend — Verification Report

## Automated Checks (Executed & Passed)

| Check | Command | Result | Notes |
| --- | --- | --- | --- |
| Unit Tests | `npm test` (`vitest run`) | **PASSED** (3 files, 11/11 tests) | Covers `rulesEngine.ts` (intent + URL scoring), `composite.ts` (weights & thresholds), and `MockApi` (`client.ts`). |
| Linter | `npm run lint` (`eslint .`) | **PASSED** (0 errors, 0 warnings) | Enforces `@typescript-eslint/no-explicit-any: error` and React Hooks rules. |
| Typecheck | `npm run typecheck` (`tsc --noEmit`) | **PASSED** (0 errors) | `strict: true`, `noImplicitAny: true`. |
| Production Build | `npm run build` (`tsc -b && vite build`) | **PASSED** (built in 5.56s) | `transformers-runtime` is isolated in its own async chunk (`dist/assets/transformers-runtime-*.js`) and only dynamically imported inside `onnxEngine.ts` when `/models/vexelcore-intent/config.json` exists. |

## Browser & Lighthouse Checks (Pending Manual / CI Run)

| Check | Status | Notes |
| --- | --- | --- |
| Route rendering & console check at `375px`, `768px`, `1440px` across `/`, `/live-demo`, `/attack-simulator`, `/soc-console`, `/sdk`, `/trust`, `/evidence`, `/roi`, `/pilot`, `*` | **NOT RUN** | `npm run preview -- --port 4173 --host 127.0.0.1` started cleanly, but Chrome DevTools MCP remote debugging was not approved/connected in time (`list_pages` timed out after 60s). |
| Lighthouse Accessibility / Best Practices / SEO (target 90+) & Desktop Performance (target 85+) | **NOT RUN** | Requires live Chrome/Lighthouse connection. |

## How to Run Browser Verification Locally

```bash
cd frontend
npm run preview -- --port 4173
```

Open `http://localhost:4173` in Chrome and verify each route at `375px`, `768px`, and `1440px` in DevTools Device Mode, and run Lighthouse on `/` and `/live-demo`.
