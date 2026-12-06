import { Keypair } from "@stellar/stellar-sdk";
import { setStellarPublicKey } from "../models/students.js";
import { fundWithFriendbot } from "./sdkHelpers.js";

export interface FeeWallet {
  publicKey: string;
  secretKey: string;
}

/**
 * Creates and funds a Stellar fee wallet for a student on testnet.
 *
 * The secret key is returned once so it can be handed off (e.g. to the
 * institution, for later withdrawal tooling) but is never persisted here —
 * only the public key is stored, since the backend only needs to watch
 * incoming payments, not move funds out.
 */
export async function createFeeWallet(studentId: string): Promise<FeeWallet> {
  const keypair = Keypair.random();
  await fundWithFriendbot(keypair.publicKey());
  setStellarPublicKey(studentId, keypair.publicKey());

  return {
    publicKey: keypair.publicKey(),
    secretKey: keypair.secret(),
  };
}
