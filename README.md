# EduPay 🎓

[![CI](https://github.com/Suzan-max/EduPay/actions/workflows/ci.yml/badge.svg)](https://github.com/Suzan-max/EduPay/actions/workflows/ci.yml)

**Transparent, installment-based fee payments on Stellar — because no one should be turned away over a payment that was already made.**

---

## The Problem

Most people who pay school or tuition fees don't pay the full amount in one go. They pay in installments — a transfer here, cash through a relative there, a mobile payment next week. On the receiving end, whoever is tracking those payments — a school bursar, a program coordinator, a small training academy — is usually doing it by hand: a notebook, a spreadsheet, a WhatsApp or SMS thread.

That system breaks down constantly. A payment gets missed in the notebook. A parent has a transfer receipt the school never recorded. A student is told their fees aren't complete when, from their side, they are. Nobody can agree on what was paid, when, or by whom — because there's no single record both sides can see.

This isn't specific to one country or one type of institution. It happens anywhere installment-based fee payment exists and the only ledger is someone's memory: private schools, bootcamps, vocational training programs, community education initiatives, anywhere fees are paid in pieces rather than all at once.

**The problem isn't that people aren't paying. The problem is that there's no shared source of truth.**

---

## The Solution

EduPay turns every fee payment into an on-chain Stellar transaction — permanent, timestamped, and visible to both the payer and the receiving institution in real time.

1. An institution registers and creates a student/participant roster with fee targets.
2. A parent or learner links to their profile using a unique code.
3. They pay any amount, anytime — a little today, more next week — via USDC or XLM on Stellar.
4. Both sides see the same live balance: total paid, amount remaining, full payment history.
5. When the fee target is reached, the record updates automatically — no manual reconciliation.

No NFTs. No complex escrow. No governance tokens. Just a transparent ledger replacing the notebook.

---

## Why Stellar

- **Fees are negligible** (~$0.0007 per transaction) — critical when payments are sent in small, frequent installments.
- **Fast finality** (3–5 seconds) means payers get instant confirmation.
- **USDC on Stellar** provides a stable payment option without local currency volatility risk.
- **Stellar's account model** maps naturally to a per-student fee wallet — each student or participant gets a dedicated Stellar account that tracks their payment history independent of any one app.

A payer who sends several installments over a term ends up with several on-chain receipts, automatically aggregated and permanently accessible. No bank statement or management software offers that at this cost or with this neutrality — only a public ledger does.

---

## Core Features

| Feature | Description |
|---|---|
| Fee Wallet | Each student/participant has a dedicated Stellar account. All payments flow to it. |
| Partial Payments | Payers send any amount at any time. Every transaction is recorded on-chain. |
| Live Balance Dashboard | Both payer and institution see the same real-time balance — no disputes. |
| Payment History | Full timestamped history of every payment, visible to both parties. |
| Clearance Notification | Automatic status update when the fee target is reached. |
| Admin Panel | Institutions manage their roster, set fee targets, and view all balances in one place. |
| Payer Portal | A simple view: how much paid, how much left, when the last payment landed. |

---

## How It Works (Technical Flow)

```
Payer → EduPay App → Stellar Payment (USDC/XLM) → Fee Wallet
                                                        ↓
                                     Institution dashboard updates in real time
                                     (via Stellar Horizon event stream)
                                                        ↓
                                     Balance == Fee target? → Auto-clear record
```

Each fee wallet is a Stellar account created by EduPay. The receiving institution is the destination. EduPay listens to the Horizon API's payment stream and updates balances automatically — no manual reconciliation needed.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Blockchain | Stellar (Horizon API, Stellar SDK) |
| Payments | USDC on Stellar, XLM |
| Smart Contracts | Soroban (optional: for fee-locking logic, not required for MVP) |
| Frontend | TypeScript + React |
| Backend | Node.js + Stellar SDK |
| Database | SQLite for the MVP (off-chain metadata), with a documented path to PostgreSQL at scale |

---

## Project Structure

```
edupay/
├── contracts/          # Optional Soroban contracts (fee lock logic)
├── frontend/           # React app — landing page with a live testnet demo
│   └── src/
│       ├── components/
│       ├── data/
│       └── styles/
├── backend/            # Node.js API — Stellar account management + event listening
│   └── src/
│       ├── db/         # SQLite connection + schema
│       ├── models/      # Schools, students, parent links, payments
│       ├── services/    # Shared balance/clearance logic
│       ├── stellar/     # Horizon integration, account creation, payment watching
│       └── routes/      # REST API for the frontend
├── docs/               # Architecture notes, setup guide
└── README.md
```

---

## Current Status

- [x] Project concept and architecture
- [x] Landing page
- [x] SQLite data layer (schools, students, parent links, payments)
- [x] Student/participant fee wallet creation (Stellar testnet)
- [x] Payment flow via Stellar SDK
- [x] Horizon payment stream listener
- [x] Auto-clearance logic
- [x] Testnet end-to-end demo (live on the landing page)
- [ ] Payer portal UI
- [ ] Institution admin dashboard
- [ ] Local-currency on-ramp integrations
- [ ] Payment notifications (SMS/email)

See [architecture.md](./architecture.md) for the full technical breakdown and [docs/setup.md](./docs/setup.md) for setup notes.

---

## Quick Start

```bash
npm install
npm run dev        # landing page, including the live testnet demo
npm run dev:api    # backend API the live demo talks to
```

The landing page lives in `frontend/` and is deployable as a static frontend.
Its "Try it" section creates a real Stellar testnet wallet and sends it a
live payment — run `npm run dev:api` alongside `npm run dev` to try it
locally; see [backend/README.md](./backend/README.md) for backend setup,
environment variables, and how to run its test suite.

---

## Who This Is For

EduPay isn't built for one country or one type of school. It's for anyone collecting installment-based fees who wants a shared, disputeless record of what's been paid — private schools and academies, vocational and coding bootcamps, community training programs, anywhere fees come in pieces instead of all at once.

---

## Why This Matters

Hundreds of millions of students worldwide pay fees in installments through systems — notebooks, spreadsheets, chat threads — that create unnecessary disputes and put learners at risk of being turned away over payments that were already made.

EduPay doesn't ask anyone to understand blockchain. Payers just see: *"You've paid 450 of 750 this term."* Institutions just see: *"38 of 120 are fully cleared."*

The blockchain is the backend. The value is the transparency.

---

## Contributing

EduPay is an independent open-source project built on Stellar. It has been submitted for funding consideration through programs such as the [Drips Wave Program](https://drips.network/wave/stellar), but it isn't owned by or limited to any single program — anyone is free to use, fork, or build on it for any Stellar-based installment payment use case.

Contributions are welcome — check the Issues tab for open tasks tagged `good-first-issue`, `frontend`, `backend`, and `stellar-integration`. Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a PR.

---

## License

MIT License — see [LICENSE](./LICENSE) for details.

---

*Built on [Stellar](https://stellar.org)*
