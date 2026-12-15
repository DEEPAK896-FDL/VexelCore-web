# VexelCore

VexelCore is an on-device payment security SDK for banks and UPI apps. It detects coercive smishing, rogue accessibility-abusing apps, and USSD call-forwarding hijacks locally on the phone, then pauses risky transfers with a biometric check before funds leave while sending only a signed, anonymized risk vector to the bank SOC.

## Repository Layout

- `frontend/` — React + TypeScript + Vite web prototype (interactive Live Demo, Attack Simulator, simulated SOC Console, SDK docs, Trust Architecture, Evidence, ROI, and Pilot form).
- `backend/` — Coming in Phase 2 (FastAPI risk-vector ingestion, telemetry streaming, and pilot onboarding API).

## Running the Frontend

```bash
cd frontend
npm install
npm run dev
```
