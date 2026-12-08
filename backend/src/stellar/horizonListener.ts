import { ingestPayment } from "../services/clearance.js";
import { horizonServer } from "./sdkHelpers.js";

const activeStreams = new Set<string>();

/**
 * Streams Horizon payment operations for a student's fee wallet and
 * ingests any incoming payment, so a payment made outside of our own
 * /payments route (e.g. directly from a wallet app) is still picked up.
 * Starts from "now" — this does not backfill history from before the
 * listener was started.
 */
export function watchStudentWallet(studentId: string, publicKey: string): void {
  if (activeStreams.has(publicKey)) return;
  activeStreams.add(publicKey);

  horizonServer
    .payments()
    .forAccount(publicKey)
    .cursor("now")
    .stream({
      onmessage: (operation) => {
        if (operation.type !== "payment") return;
        const payment = operation;
        if (payment.to !== publicKey) return;

        const assetCode = payment.asset_type === "native" ? "XLM" : payment.asset_code ?? "unknown";
        ingestPayment({
          studentId,
          stellarTransactionHash: payment.transaction_hash,
          amount: Number(payment.amount),
          assetCode,
        });
      },
      onerror: (error) => {
        console.error(`Horizon stream error for ${publicKey}:`, error);
      },
    });
}

export function isWatching(publicKey: string): boolean {
  return activeStreams.has(publicKey);
}
