import { Asset, Keypair, Operation, TransactionBuilder } from "@stellar/stellar-sdk";
import { Horizon } from "@stellar/stellar-sdk";
import { env } from "../env.js";

export const horizonServer = new Horizon.Server(env.stellarHorizonUrl);

export function isTestnet(): boolean {
  return env.stellarHorizonUrl.includes("testnet");
}

export async function fundWithFriendbot(publicKey: string): Promise<void> {
  if (!isTestnet()) {
    throw new Error("Friendbot funding is only available on testnet");
  }
  const response = await fetch(
    `https://friendbot.stellar.org?addr=${encodeURIComponent(publicKey)}`
  );
  if (!response.ok) {
    throw new Error(`Friendbot funding failed: ${response.status} ${await response.text()}`);
  }
}

/**
 * Submits a native XLM payment from the payer's keypair to a student's fee
 * wallet. The payer's secret key is used only to sign this one transaction
 * and is never persisted — the backend has no custody of payer funds.
 */
export async function submitPayment(input: {
  payerSecretKey: string;
  destinationPublicKey: string;
  amount: string;
}): Promise<{ hash: string }> {
  const payerKeypair = Keypair.fromSecret(input.payerSecretKey);
  const payerAccount = await horizonServer.loadAccount(payerKeypair.publicKey());
  const baseFee = await horizonServer.fetchBaseFee();

  const transaction = new TransactionBuilder(payerAccount, {
    fee: String(baseFee),
    networkPassphrase: env.stellarNetworkPassphrase,
  })
    .addOperation(
      Operation.payment({
        destination: input.destinationPublicKey,
        asset: Asset.native(),
        amount: input.amount,
      })
    )
    .setTimeout(30)
    .build();

  transaction.sign(payerKeypair);

  const result = await horizonServer.submitTransaction(transaction);
  return { hash: result.hash };
}
