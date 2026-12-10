# Backend

The EduPay Node.js API. Currently a running scaffold with a health check
endpoint — the Stellar integration and roster/payment routes below are
being built out incrementally.

## Running locally

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

The server starts on `http://localhost:4000` by default; `GET /health`
returns `{ "status": "ok" }`.

## Testing

```bash
npm test               # unit tests (in-memory SQLite, no network)
npm run test:integration  # hits live Stellar testnet (slower)
```

Unit tests cover the data layer and the balance/clearance logic in
`services/clearance.ts`. The integration test funds a real testnet
account via Friendbot and confirms it on-chain through Horizon.

## Planned Responsibilities

- **Institution onboarding**: Registration and student/participant roster management
- **Payer linking**: Unique student code generation and parent/payer-to-student mapping
- **Stellar wallet creation**: Generate dedicated fee wallet (Stellar account) per student
- **Horizon payment stream handling**: Listen to Stellar's event stream for real-time payment updates
- **Balance reconciliation**: Automatically aggregate payments and update student balances
- **Auto-clearance logic**: Update student status when the fee target reaches 100%
- **Notification triggers**: Alerts for payment confirmations and clearance status

## Tech Stack

- **Runtime**: Node.js
- **Blockchain SDK**: Stellar SDK (for account creation and Horizon API integration)
- **Database**: SQLite for the MVP (off-chain metadata: schools, students, parent/payer links, fee plans), with a documented path to PostgreSQL at scale
- **API**: REST endpoints for frontend consumption

## Key Modules

```
backend/
├── src/
│   ├── db/
│   │   ├── client.ts             # SQLite connection + schema setup
│   │   └── schema.ts             # Table definitions
│   ├── models/
│   │   ├── schools.ts            # School records
│   │   ├── students.ts           # Student roster, fee targets, student codes
│   │   ├── parentLinks.ts        # Parent/payer-to-student links
│   │   └── payments.ts           # Cached payment records
│   ├── stellar/
│   │   ├── accountCreation.ts    # Create student fee wallets
│   │   ├── horizonListener.ts    # Stream payment events
│   │   └── sdkHelpers.ts         # Stellar SDK utilities
│   └── routes/
│       ├── schools.ts            # Institution registration and management
│       ├── students.ts           # Student roster and fee configuration
│       ├── payments.ts           # Payment history and balance queries
│       └── parents.ts            # Parent/payer linking and portal access
```

The data layer (`db/`, `models/`), Stellar testnet account creation,
core REST routes (schools, students, parent/payer linking), the
payment submission flow, and the Horizon payment stream listener are
all implemented and verified against live testnet — including a
payment submitted completely outside of this API, picked up by the
listener on its own.

## Why Stellar

- **Fees of ~$0.0007 per transaction** — critical for small installment payments
- **3–5 second finality** — instant confirmation for payers
- **Immutable transaction history** — the ledger is the receipt
- **USDC on Stellar** — stable balance without local currency volatility
- **Account model** — each student gets a dedicated Stellar account as their fee wallet

## Implementation Priority

1. Student fee wallet creation (Stellar account per student)
2. Horizon payment stream listener (real-time balance updates)
3. Payer payment flow via Stellar SDK
4. Auto-clearance logic
5. REST API for frontend integration

---

*An independent open-source project built on [Stellar](https://stellar.org)*

