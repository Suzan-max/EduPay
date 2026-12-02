import "dotenv/config";

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 4000),
  stellarHorizonUrl: required(
    "STELLAR_HORIZON_URL",
    "https://horizon-testnet.stellar.org"
  ),
  stellarNetworkPassphrase: required(
    "STELLAR_NETWORK_PASSPHRASE",
    "Test SDF Network ; September 2015"
  ),
  databaseUrl: required("DATABASE_URL", "./data/edupay.db"),
};
