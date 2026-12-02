import { randomUUID } from "node:crypto";
import { db } from "../db/client.js";

export interface Payment {
  id: string;
  student_id: string;
  stellar_transaction_hash: string;
  amount: number;
  asset_code: string;
  created_at: string;
}

export function recordPayment(input: {
  studentId: string;
  stellarTransactionHash: string;
  amount: number;
  assetCode: string;
}): Payment | undefined {
  const id = randomUUID();
  // stellar_transaction_hash is UNIQUE — re-processing the same Horizon
  // event (e.g. after a listener restart) is a no-op rather than a crash.
  db.prepare(
    `INSERT OR IGNORE INTO payments (id, student_id, stellar_transaction_hash, amount, asset_code)
     VALUES (?, ?, ?, ?, ?)`
  ).run(id, input.studentId, input.stellarTransactionHash, input.amount, input.assetCode);

  return getPaymentByHash(input.stellarTransactionHash);
}

export function getPaymentByHash(hash: string): Payment | undefined {
  return db
    .prepare("SELECT * FROM payments WHERE stellar_transaction_hash = ?")
    .get(hash) as Payment | undefined;
}

export function getPaymentsByStudent(studentId: string): Payment[] {
  return db
    .prepare("SELECT * FROM payments WHERE student_id = ? ORDER BY created_at DESC")
    .all(studentId) as Payment[];
}

export function getTotalPaid(studentId: string): number {
  const row = db
    .prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE student_id = ?")
    .get(studentId) as { total: number };
  return row.total;
}
