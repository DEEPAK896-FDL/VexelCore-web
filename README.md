<div align="center">
  <img src="frontend/public/favicon.svg" alt="VexelCore logo" width="72" />
  <h1>VexelCore</h1>
  <p><strong>Stop the drain before the money moves.</strong></p>
  <p>On-device defense against coercive smishing and silent account takeover for mobile banking and UPI apps.</p>

  <p>
    <img src="https://img.shields.io/badge/Vite-8.4.3-0B132B?style=flat-square" alt="Vite 8.4.3" />
    <img src="https://img.shields.io/badge/React-19.3.1-0B132B?style=flat-square" alt="React 19.3.1" />
    <img src="https://img.shields.io/badge/TypeScript-5.9.3-0B132B?style=flat-square" alt="TypeScript 5.9.3" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.4.19-0B132B?style=flat-square" alt="Tailwind CSS 3.4.19" />
    <img src="https://img.shields.io/badge/ONNX_Runtime_Web-Transformers.js_4.3.2-0B132B?style=flat-square" alt="ONNX Runtime Web via Transformers.js 4.3.2" />
  </p>

  <p>
    <a href="#overview">Overview</a> |
    <a href="#how-it-works">How it works</a> |
    <a href="#architecture-and-trust-boundaries">Architecture</a> |
    <a href="#tech-stack">Tech stack</a> |
    <a href="#getting-started">Getting started</a> |
    <a href="#roadmap">Roadmap</a> |
    <a href="#team-aegis">Team</a>
  </p>
</div>

---

## Overview

VexelCore is a pre-transaction security layer designed to embed inside retail banking and UPI apps. It evaluates coercive SMS lures, rogue accessibility services, hidden bank alerts, and `*21*` call-forwarding posture locally on the handset before funds leave. When combined risk crosses policy thresholds, it pauses the transfer with a biometric check and sends only a signed, zero-PII risk vector to the bank SOC.

Built by Team AEGIS for HACKZ. Track: FinTech, Fraud & Financial Security.

## The problem

Existing server-side fraud rules evaluate a transfer only after the customer has already been coerced into approving the OTP or UPI PIN.

| Metric | Reported figure | Context | Source |
| --- | --- | --- | --- |
| Reported cyber fraud losses (2023 to 2024) | ₹7,465 Cr to ₹22,846 Cr (+206%) | Annual reported losses across India rose 206% year-over-year. | [MHA, Parliament replies](https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2287674) |
| NCRP reported losses (2025) | ₹22,495 Cr | Total cyber fraud losses reported on the National Cyber Crime Reporting Portal in 2025. | [NCRP / MHA](https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2287674) |
| Cyber fraud complaints (FY2023-24 to FY2025-26) | 53.8 lakh+ | More than 53.8 lakh cyber fraud complaints recorded across the three-year window. | [PIB (PRID 2287674)](https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2287674) |
| CFCFRMS funds saved (till 30 June 2026) | ₹11,158 Cr+ | More than ₹11,158 crore saved across more than 32.80 lakh complaints. | [PIB (PRID 2290377)](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2290377) |
| USSD call-forwarding suspension | 15 April 2024 | DoT suspended USSD-based call forwarding (`*21*` etc.); I4C has since warned of `*21*` scams. | [DoT Circular (28 Mar 2024)](https://dot.gov.in/sites/default/files/28032024%20ussd.pdf) |

## How it works

```mermaid
flowchart LR
  A[Incoming SMS and URL] --> B[On-device intent scoring]
  C[OS posture and USSD audit] --> D[Composite risk fusion]
  B --> D
  D -->|Below 0.35| E[Allow transfer]
  D -->|0.35 to 0.65| F[Biometric circuit breaker]
  D -->|Above 0.65| G[Hold transfer and send signed vector]
```

1. **On-device intent scoring**: Evaluates urgent KYC, e-challan, utility cut-off, APK, and `*21*` patterns locally without uploading raw text (Target: under 50 ms inference, under 4 MB SDK core).
2. **OS posture and USSD auditing**: Checks for unknown `AccessibilityService` access, `NotificationListenerService` alert suppression, and active call forwarding.
3. **Biometric circuit breaker**: Fuses intent (`0.45`) and device posture (`0.55`) into a composite score; medium-to-high risk pauses the payment inside the bank app.
4. **Signed risk vector**: Sends only numeric scores, boolean posture flags, and hardware attestation metadata to the bank SOC.

## Architecture and trust boundaries

```mermaid
flowchart LR
  subgraph Z1[Untrusted device and OS signals]
    S1[SMS and notification lures]
    S2[AccessibilityService state]
    S3[Call-forwarding posture]
  end

  subgraph Z2[VexelCore app sandbox]
    V1[Kotlin or Swift SDK]
    V2[TinyBERT INT8 via TFLite or ONNX]
    V3[Android Keystore or App Attest]
  end

  subgraph Z3[Bank risk and SOC cloud]
    B1[FastAPI ingestion]
    B2[Kafka stream]
    B3[Redis velocity state]
  end

  S1 --> V1
  S2 --> V1
  S3 --> V1
  V1 --> V2
  V2 --> V3
  V3 -->|mTLS + certificate pinning / AES-GCM signed risk vector, zero PII| B1
  B1 --> B2
  B2 --> B3
```

## Attack journey with and without VexelCore

| Stage | Without VexelCore | With VexelCore |
| --- | --- | --- |
| Bait | Urgent KYC, e-challan, or courier SMS arrives on the phone. | Same SMS arrives; intent engine scores coercion locally. |
| Trap | Victim taps a lookalike link, installs an APK, or dials `*21*`. | Posture audit flags `AccessibilityService` or call forwarding. |
| Silence | Malware hides bank SMS alerts or forwards OTP calls. | Alert suppression and forwarding add `0.30` to composite risk. |
| Drain | Coerced transfer clears before anyone notices. | Biometric circuit breaker pauses transfer and alerts bank SOC. |

## Features

### Public site

| Route | Purpose |
| --- | --- |
| `/` | Sixteen-section product story with embedded mini scanner and trust-boundary diagram. |
| `/docs` | Four-step Kotlin and Swift SDK integration guide, policy JSON, and Target budgets. |
| `/trust` | Interactive three-boundary architecture diagram, data-flow table, and threat model. |
| `/evidence` | Verified Indian cyber-fraud statistics table and 2023–2025 loss bar chart. |
| `/roi` | Interactive loss-avoidance and ops-handling savings calculator (Projected). |
| `/pilot` | Validated pilot onboarding request form. |
| `/login` | Split-screen sign-in with one-click guest evaluator access. |
| `/signup` | Account creation with role selection and password strength meter. |

### Signed-in app

| Route | Purpose |
| --- | --- |
| `/app` | Role-tailored overview (analyst SOC highlights, developer checklist, or evaluator tour). |
| `/app/scanner` | Browser-local SMS and link scanner with session history and JSON export. |
| `/app/simulator` | Four attack scenarios with VexelCore OFF/ON toggle, timeline scrubber, and biometric modal. |
| `/app/soc` | Simulated bank fraud console with live risk vector stream, charts, drawer, and threshold slider. |
| `/app/integration` | Sandbox key generator (`vxl_test_xxxx`), policy threshold sliders, and live JSON preview. |
| `/app/settings` | Profile details, sign out, and local data reset. |

## What is real and what is simulated

| Category | Status in this repository |
| --- | --- |
| Real (runs in browser) | Deterministic SMS/URL rule scoring, composite risk calculation, latency measurement (`performance.now`), network-request counter, and UI. |
| Simulated (frontend mock) | OS device posture toggles, live bank SOC event stream (`MockApi`), sign-in session (`MockAuth`), and pilot request storage in `localStorage`. |
| Not built yet | Native Android/iOS mobile SDK binaries, FastAPI/Kafka/Redis backend, and fine-tuned TinyBERT weights (unless ONNX files are placed locally). |

## Screenshots

| Landing hero (1440 px) | Sticky how-it-works section (1440 px) |
| --- | --- |
| ![Landing hero](docs/screenshots/landing-hero.jpg) | ![How it works](docs/screenshots/landing-how-it-works.jpg) |

| Intent scanner | Attack simulator |
| --- | --- |
| ![Intent scanner](docs/screenshots/scanner.jpg) | ![Attack simulator](docs/screenshots/simulator.jpg) |

| Bank SOC console | Sign-in screen (1440 px) |
| --- | --- |
| ![Bank SOC console](docs/screenshots/soc-console.jpg) | ![Sign-in screen](docs/screenshots/login.jpg) |

| Mobile landing (375 px) | |
| --- | --- |
| ![Mobile landing](docs/screenshots/landing-mobile.jpg) | |

## Tech stack

| Area | Technology | Purpose |
| --- | --- | --- |
| Build tool | Vite `8.4.3` | Fast development server, code splitting, and production bundling |
| UI framework | React `19.3.1`, TypeScript `5.9.3` | Strict-typed component architecture (`noImplicitAny`) |
| Routing | React Router `8.5.4` | Data router (`createBrowserRouter`), auth guards, and lazy routes |
| Styling | Tailwind CSS `3.4.19`, CSS variables | Institutional palette, Midnight bands, and responsive 8-pt spacing |
| State & forms | Zustand `5.1.0`, React Hook Form `7.93.0`, Zod `4.6.7` | Auth session state and schema-validated forms |
| Headless UI | Radix UI primitives, `cmdk` `1.1.1` | Accessible dialogs, dropdowns, tabs, accordions, popovers, and `Ctrl+K` palette |
| Charts & code | Recharts `3.11.3`, `prism-react-renderer` `2.4.1` | Fraud trend charts and Kotlin/Swift/JSON syntax highlighting |
| On-device ML | `@huggingface/transformers` `4.3.2` | Lazy-loaded local INT8 ONNX runtime (WebAssembly files in `public/wasm/`) |
| Testing & QA | Vitest `5.1.2`, Testing Library, ESLint `10.17.0`, Playwright `1.59.1` | Unit tests, strict linting, and multi-viewport browser smoke verification |

## Project structure

```text
.
├── docs/
│   └── screenshots/              # Captured UI screenshots (JPEG)
└── frontend/
    ├── public/
    │   ├── models/
    │   │   └── vexelcore-intent/ # Drop-in directory for local INT8 ONNX model files
    │   ├── wasm/                 # Self-hosted ONNX Runtime Web WASM binaries
    │   └── favicon.svg           # VexelCore shield-hexagon mark
    └── src/
        ├── app/                  # Router, public Layout, and signed-in AppShell
        ├── components/           # Auth, landing sections, phone frames, and UI primitives
        ├── config/               # Single source of truth for brand metadata
        ├── data/                 # Verified evidence stats, sample SMS/URLs, attack scenarios
        ├── lib/                  # Scoring engines, composite risk, mock/live API & auth, stores
        ├── pages/                # Public pages and signed-in /app/* workspace pages
        ├── styles/               # CSS design tokens
        └── tests/                # Vitest unit & component tests
```

## Getting started

### Prerequisites

- Node.js LTS (v20+ recommended; verified on v24.13.0)
- Git

### Commands

Run all commands inside `frontend/`:

```bash
cd frontend
npm install       # Install dependencies
npm run dev       # Start Vite development server
npm run build     # Type-check and build production bundle to dist/
npm run preview   # Serve production build locally
npm test          # Run Vitest unit tests
npm run lint      # Run ESLint
npm run typecheck # Run TypeScript compiler check
```

### Routes

| Path | Access | Notes |
| --- | --- | --- |
| `/` | Public | Product landing page with mini scanner |
| `/docs`, `/trust`, `/evidence`, `/roi`, `/pilot` | Public | Documentation, architecture, data, calculator, pilot form |
| `/login`, `/signup` | Public | Mock authentication with guest evaluator access |
| `/app`, `/app/scanner`, `/app/simulator`, `/app/soc`, `/app/integration`, `/app/settings` | Signed-in (`RequireAuth`) | Redirects to `/login?next=<path>` when signed out |
| `/live-demo`, `/attack-simulator`, `/soc-console`, `/sdk` | Redirect | Redirects to `/app/scanner`, `/app/simulator`, `/app/soc`, `/docs` |

## Demo walkthrough

1. Open `/login` and click **Continue as guest evaluator** to enter `/app` without entering credentials.
2. Open **Intent Scanner** (`/app/scanner`), click sample SMS chips, and inspect the risk ring, latency, and `Network requests: 0`.
3. Open **Attack Simulator** (`/app/simulator`), toggle **VexelCore OFF/ON**, and step through a scenario to trigger the simulated biometric prompt.
4. Open **Bank Console** (`/app/soc`), adjust the hold threshold slider, and click any live row to inspect its zero-PII signed risk vector JSON.
5. Open **SDK Integration** (`/app/integration`) and click **Generate sandbox key** to create and copy a masked `vxl_test_xxxx` key.

## Model integration

To enable browser-native ONNX inference on the scanner instead of the deterministic rule fallback, place an exported INT8 TinyBERT text-classification model inside `frontend/public/models/vexelcore-intent/` with these files:

- `config.json` (Hugging Face model config with `id2label` mapping containing `SMISHING` / `BENIGN`)
- `tokenizer.json`
- `tokenizer_config.json`
- `onnx/model_quantized.onnx` (INT8 quantized ONNX weights)

When `config.json` is present, [onnxEngine.ts](frontend/src/lib/engine/onnxEngine.ts) loads `@huggingface/transformers` lazily with `allowRemoteModels = false` and local WASM binaries from `frontend/public/wasm/`, switching the scanner badge from **Rule-based engine** to **TinyBERT INT8 (ONNX)**.

## Roadmap

- [x] Frontend product site, auth flow, and interactive evaluation workspace
- [x] Deterministic rule-based intent engine and composite risk policy
- [x] Typed mock/live API and auth adapter contract
- [ ] Smishing dataset curation, TinyBERT fine-tuning, and INT8 ONNX export
- [ ] FastAPI backend with ONNX Runtime and httpOnly session auth
- [ ] Redis velocity state and Kafka telemetry pipeline
- [ ] Native Android (Kotlin) and iOS (Swift) SDK packages
- [ ] Controlled bank pilot evaluation

## Security and privacy design

- Raw SMS bodies, contact lists, and screen text never leave the mobile sandbox.
- Only numeric risk scores, boolean posture flags, and hardware-attested vector IDs cross the network.
- Transport uses mTLS with certificate pinning and AES-GCM signed payloads.
- Designed to align with RBI digital payment security controls and OWASP MASVS. Not certified.

## Team AEGIS

Sri Eshwar College of Engineering | Track: FinTech, Fraud & Financial Security | HACKZ

| Name | Role | Focus |
| --- | --- | --- |
| Deepak M S | Team Lead, Full-Stack and Integration | Product direction, system architecture, frontend-to-backend integration, deployment |
| Deepalakshimi S | ML and Data Lead | Smishing dataset curation, TinyBERT fine-tuning, INT8 ONNX export, evaluation |
| Darshan P M | Frontend and UI/UX Lead | Design system, landing page, attack simulator, app shell |
| Atchaya E | Security and Backend Engineer | Threat modelling, FastAPI service, telemetry, compliance mapping |

## Acknowledgements and data sources

- Ministry of Home Affairs (MHA) & National Cyber Crime Reporting Portal (NCRP) data via [PIB Press Release 2287674](https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2287674)
- Citizen Financial Cyber Fraud Reporting and Management System (CFCFRMS) figures via [PIB Press Release 2290377](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2290377)
- Department of Telecommunications (DoT) USSD call-forwarding suspension circular: [28 March 2024 PDF](https://dot.gov.in/sites/default/files/28032024%20ussd.pdf)

## License

Copyright (c) 2026 Team AEGIS. All rights reserved.
