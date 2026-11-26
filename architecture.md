# EduPay Architecture

## Purpose

EduPay solves a critical problem: there is no shared source of truth for installment-based fee payments. Parents and learners pay through relatives, mobile transfers, or cash, in pieces rather than all at once. The receiving institution tracks this by hand — a notebook, a spreadsheet, a chat thread. Records get lost. People get turned away over payments already made. This happens everywhere installment fee payment exists, not in any one country.

EduPay creates a payment record that both sides see, neither side can alter, and no one has to manually maintain. The product goal is simple: every student or participant has a transparent running balance backed by Stellar's immutable ledger.

## System Layers

### 1. Frontend

The frontend is a React + TypeScript application with two near-term surfaces:

- a parent portal for balances, recent payments, and payment prompts
- a school dashboard for roster management, fee configuration, and clearance tracking

For this setup phase, the frontend ships a landing page that introduces the product and prepares the repo for future authenticated flows.

### 2. Backend API

The backend will be a Node.js service responsible for:

- school onboarding and student roster management
- unique student code generation and parent linking
- Stellar account creation per student wallet
- listening to Horizon payment events
- syncing off-chain metadata and computed balances to the database
- exposing REST endpoints for the frontend

### 3. Stellar Integration

Stellar isn't a design choice here — it's what makes the core idea possible.

- **Fees of ~$0.0007 per transaction** mean payers can send small installments without losing money to charges
- **3–5 second finality** gives payers instant confirmation every time they pay
- **Immutable transaction history** means neither side can alter the record — the ledger is the receipt
- **USDC on Stellar** gives institutions a stable balance without local currency volatility risk
- **Stellar account per student** means the payment history is tied to the student, not the app

Each student is represented by a dedicated Stellar fee wallet. Payers pay with XLM or USDC. The backend watches Horizon payment streams and reconciles each incoming transfer against student records. Clearance logic updates the student status automatically when the paid amount reaches the configured fee target.

### 4. Data Layer

The database stores application metadata that should not live on-chain:

- schools/institutions
- students/participants
- parent or payer link records
- fee plans
- cached payment records
- notification state

For the MVP this is SQLite, kept dependency-light for local development and demos. The chain remains the transaction source of truth; the database supports fast UI queries and admin workflows and can be swapped for PostgreSQL as usage grows.

## Suggested Module Breakdown

```text
frontend/
  src/
    components/      Shared UI sections
    data/            Landing page and demo content
    styles/          Global theme and layout styles

backend/
  src/
    routes/          REST endpoints for schools, students, payments
    stellar/         Wallet creation, Horizon streaming, SDK helpers

contracts/
  Optional Soroban experiments for fee-locking or advanced settlement rules
```

## Request Flow

1. An institution registers and creates a roster with fee targets.
2. EduPay creates a dedicated Stellar wallet (fee wallet) for each student or participant.
3. A parent or payer links to the relevant profile using a unique code.
4. The payer pays any amount, anytime — a little today, more next week — via USDC or XLM on Stellar.
5. Horizon API streams the transaction to the backend in real time.
6. EduPay updates the running paid amount, outstanding balance, and payment history automatically.
7. When the balance reaches the fee target, the record auto-clears — no staff input required.
8. Both payer and institution see the same live balance: total paid, amount remaining, full payment history.

**No manual reconciliation. No disputes. No one turned away over a payment that was already made.**

## MVP Boundaries

The next implementation wave should prioritize:

- Student fee wallet creation (Stellar account per student)
- Parent payment flow via Stellar SDK
- Horizon payment stream listener (real-time balance updates)
- Parent portal UI (balance + payment history)
- School admin dashboard (roster + clearance status)
- Auto-clearance logic

Post-MVP additions:
- Payment notifications (SMS/email)
- Local-currency on-ramp integrations (local payment gateways → USDC)
- Multi-term history and reports
- Fee receipt PDF generation

The current repo setup intentionally stops short of backend implementation so the product story, repo structure, and frontend presentation can be reviewed and deployed first.

