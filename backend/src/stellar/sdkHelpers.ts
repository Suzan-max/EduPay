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
