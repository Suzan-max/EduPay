import { useEffect, useRef, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

interface DemoWallet {
  studentCode: string;
  feeTarget: number;
  publicKey: string;
}

interface StudentBalance {
  paid: number;
  outstanding: number;
  cleared: 0 | 1;
}

type Status = "idle" | "starting" | "ready" | "paying" | "error";

function explorerAccountUrl(publicKey: string): string {
  return `https://stellar.expert/explorer/testnet/account/${publicKey}`;
}

function explorerTxUrl(hash: string): string {
  return `https://stellar.expert/explorer/testnet/tx/${hash}`;
}

export function LiveDemo() {
  const [status, setStatus] = useState<Status>("idle");
  const [wallet, setWallet] = useState<DemoWallet | null>(null);
  const [balance, setBalance] = useState<StudentBalance | null>(null);
  const [lastTxHash, setLastTxHash] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  async function refreshBalance(studentCode: string) {
    const response = await fetch(`${API_BASE_URL}/students/code/${studentCode}`);
    if (!response.ok) return;
    const student = await response.json();
    setBalance({ paid: student.paid, outstanding: student.outstanding, cleared: student.cleared });
  }

  async function startDemo() {
    setStatus("starting");
    setErrorMessage(null);
    try {
      const response = await fetch(`${API_BASE_URL}/demo/setup`, { method: "POST" });
      if (!response.ok) throw new Error((await response.json()).error ?? "setup failed");
      const demoWallet: DemoWallet = await response.json();
      setWallet(demoWallet);
      setBalance({ paid: 0, outstanding: demoWallet.feeTarget, cleared: 0 });
      setStatus("ready");

      pollRef.current = setInterval(() => refreshBalance(demoWallet.studentCode), 5000);
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Could not reach the EduPay API. Is it running locally?"
      );
    }
  }

  async function sendTestPayment() {
    if (!wallet) return;
    setStatus("paying");
    setErrorMessage(null);
    try {
      const response = await fetch(
        `${API_BASE_URL}/students/code/${wallet.studentCode}/demo-payment`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: 15 }),
        }
      );
      if (!response.ok) throw new Error((await response.json()).error ?? "payment failed");
      const result = await response.json();
      setLastTxHash(result.stellarTransactionHash);
      setBalance({ paid: result.totalPaid, outstanding: result.outstanding, cleared: result.cleared });
      setStatus("ready");
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Payment failed");
    }
  }

  return (
    <div className="live-demo-card">
      {!wallet && (
        <>
          <p className="live-demo-copy">
            This spins up a real student fee wallet on the Stellar testnet and lets
            you send it an actual on-chain payment — no wallet or setup required.
          </p>
          <button className="primary-btn" onClick={startDemo} disabled={status === "starting"}>
            {status === "starting" ? "Creating testnet wallet…" : "Start live demo"}
          </button>
        </>
      )}

      {wallet && balance && (
        <div className="live-demo-grid">
          <div className="board-balance">
            <div>
              <span>Fee target</span>
              <strong>{wallet.feeTarget} XLM</strong>
            </div>
            <div>
              <span>Paid so far</span>
              <strong>{balance.paid} XLM</strong>
            </div>
            <div>
              <span>Outstanding</span>
              <strong>{balance.outstanding} XLM</strong>
            </div>
          </div>

          <p className="live-demo-copy">
            Student code <code>{wallet.studentCode}</code> · fee wallet{" "}
            <a href={explorerAccountUrl(wallet.publicKey)} target="_blank" rel="noreferrer">
              view on Stellar Expert
            </a>
          </p>

          {balance.cleared ? (
            <p className="live-demo-cleared">Fee target reached — auto-cleared ✓</p>
          ) : (
            <button className="primary-btn" onClick={sendTestPayment} disabled={status === "paying"}>
              {status === "paying" ? "Sending payment…" : "Send 15 XLM test payment"}
            </button>
          )}

          {lastTxHash && (
            <p className="live-demo-copy">
              Last payment:{" "}
              <a href={explorerTxUrl(lastTxHash)} target="_blank" rel="noreferrer">
                {lastTxHash.slice(0, 12)}…
              </a>
            </p>
          )}
        </div>
      )}

      {errorMessage && (
        <p className="live-demo-error">
          {errorMessage} — run the backend locally with <code>npm run dev:api</code> to try this.
        </p>
      )}
    </div>
  );
}
