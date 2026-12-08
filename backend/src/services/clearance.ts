import { getTotalPaid, recordPayment } from "../models/payments.js";
import { getStudentById, setCleared } from "../models/students.js";

export interface IngestResult {
  totalPaid: number;
  outstanding: number;
  cleared: boolean;
}

/**
 * Records a payment against a student and re-evaluates clearance.
 * Shared by the payment submission route and the Horizon listener so
 * both paths (a payment we submitted, and one Horizon observed
 * independently) apply the same balance/clearance logic.
 */
export function ingestPayment(input: {
  studentId: string;
  stellarTransactionHash: string;
  amount: number;
  assetCode: string;
}): IngestResult | undefined {
  const student = getStudentById(input.studentId);
  if (!student) return undefined;

  recordPayment(input);

  const totalPaid = getTotalPaid(student.id);
  const cleared = totalPaid >= student.fee_target;
  if (cleared && !student.cleared) {
    setCleared(student.id, true);
  }

  return {
    totalPaid,
    outstanding: Math.max(student.fee_target - totalPaid, 0),
    cleared,
  };
}
