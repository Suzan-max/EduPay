export const stats = [
  { label: "Settlement speed", value: "3–5 sec" },
  { label: "Transaction cost", value: "~$0.0007" },
  { label: "Payment model", value: "Installments" },
];

export const features = [
  {
    title: "Fee Wallet",
    description:
      "Each student has a dedicated Stellar account. All payments flow to it. The payment history is tied to the student, not the app.",
  },
  {
    title: "Partial Payments",
    description:
      "Payers send any amount at any time — a little today, more next week. Every transaction is recorded on-chain with timestamps.",
  },
  {
    title: "Live Balance Dashboard",
    description:
      "Both payer and institution see the same real-time balance. No disputes possible. The ledger is the receipt.",
  },
  {
    title: "Auto-Clearance",
    description:
      "When the fee target is reached, the student's status updates automatically. No manual reconciliation needed.",
  },
  {
    title: "Why Stellar",
    description:
      "Fees of ~$0.0007 per transaction. 3–5 second finality. Immutable history. USDC stability. Only a public blockchain makes the record truly neutral.",
  },
  {
    title: "Full Payment History",
    description:
      "Timestamped record of every payment, visible to both parties forever. Seven payments across a term = seven on-chain receipts, automatically aggregated.",
  },
];

export const steps = [
  "Institution registers and creates a roster with fee targets.",
  "Parent or payer links to their profile with a unique code.",
  "Payer pays any amount, anytime — a little today, more next week — via USDC or XLM on Stellar.",
  "Horizon API streams the transaction. Institution dashboard updates in real time.",
  "Balance reaches fee target? Student status auto-clears. No staff input required.",
];

export const pillars = [
  {
    title: "For payers",
    body: "You've paid 600 of 1,000 USDC this term. See exactly how much has been paid, how much is left, and when the latest payment landed. No disputes.",
  },
  {
    title: "For institutions",
    body: "38 of 120 students are fully cleared. Replace paper ledgers and scattered chat-thread alerts with a single transparent payment record per student.",
  },
  {
    title: "For students",
    body: "No one should be turned away over a payment that was already made. Fewer payment disputes means fewer days lost to adults arguing over what was paid.",
  },
];
