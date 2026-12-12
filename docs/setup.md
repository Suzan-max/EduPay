# Setup Notes

## What is included

- `frontend/` Vite + React + TypeScript landing page, including a live
  interactive Stellar testnet demo (not a mockup)
- `backend/` a working Node.js + TypeScript API: SQLite data layer, Stellar
  testnet account creation, REST routes, payment submission, and a Horizon
  payment stream listener
- Automated tests (`backend/`: unit tests + one testnet integration test)
  and a CI workflow that runs on every push/PR
- `contracts/` reserved for optional future Soroban work (not needed for
  the current MVP — see [contracts/README.md](../contracts/README.md))

## What is not implemented yet

- A full authenticated parent/payer portal (today there's a one-off live
  demo, not persistent per-user accounts)
- A full institution admin dashboard (roster + clearance UI beyond the API)
- Local-currency on-ramp integrations
- Payment notifications (SMS/email)

## Current Status

The landing page is fully functional and ready to deploy. It communicates the core value proposition:

**"Because no one should be turned away over a payment that was already made."**

Its "Try it" section is a real, working demo: it creates an actual funded
Stellar testnet wallet through the backend API and lets a visitor send it a
real on-chain payment, with the balance and clearance status updating live.

## Deployment

The frontend can be deployed to static hosts such as Vercel, Netlify, or Cloudflare Pages after running:

```bash
npm install
npm run build
```

The build output will be in `frontend/dist/`. Set `VITE_API_URL` at build
time to point the deployed landing page at a reachable backend if you want
the live demo to work in production — see [frontend/.env.example](../frontend/.env.example).

The backend can run anywhere Node.js runs; see [backend/README.md](../backend/README.md)
for its environment variables and run instructions.

## Next Steps

1. **Payer Portal**: Build an authenticated payer view with persistent accounts, not just the one-off demo
2. **Institution Dashboard**: Build a UI for roster management and clearance tracking on top of the existing REST API
3. **Local-currency on-ramp**: Integrate a local payment gateway → USDC
4. **Notifications**: SMS/email alerts on payment and clearance

## Target Users

- **Parents and learners** anywhere who pay school or program fees in installments
- **Private schools and academies** (50–500 students) that want to eliminate bursar/administrator disputes
- **Vocational and coding bootcamps** with installment or monthly payment plans

