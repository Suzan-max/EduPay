import { Router } from "express";
import {
  getStudentByCode,
  getStudentById,
  setCleared,
} from "../models/students.js";
import { getPaymentsByStudent, getTotalPaid, recordPayment } from "../models/payments.js";
import { submitPayment } from "../stellar/sdkHelpers.js";

export const paymentsRouter = Router();

paymentsRouter.post("/students/code/:code/payments", async (req, res) => {
  const student = getStudentByCode(req.params.code);
  if (!student) {
    return res.status(404).json({ error: "student not found" });
  }
  if (!student.stellar_public_key) {
    return res.status(409).json({ error: "student has no fee wallet yet" });
  }

  const { payerSecretKey, amount } = req.body ?? {};
  if (typeof payerSecretKey !== "string" || payerSecretKey.trim().length === 0) {
    return res.status(400).json({ error: "payerSecretKey is required" });
  }
  const amountNumber = Number(amount);
  if (!Number.isFinite(amountNumber) || amountNumber <= 0) {
    return res.status(400).json({ error: "amount must be a positive number" });
  }

  let submission: { hash: string };
  try {
    submission = await submitPayment({
      payerSecretKey,
      destinationPublicKey: student.stellar_public_key,
      amount: amountNumber.toString(),
    });
  } catch (err) {
    return res.status(502).json({
      error: "Stellar payment failed",
      detail: err instanceof Error ? err.message : String(err),
    });
  }

  recordPayment({
    studentId: student.id,
    stellarTransactionHash: submission.hash,
    amount: amountNumber,
    assetCode: "XLM",
  });

  const totalPaid = getTotalPaid(student.id);
  const cleared = totalPaid >= student.fee_target;
  if (cleared && !student.cleared) {
    setCleared(student.id, true);
  }

  res.status(201).json({
    stellarTransactionHash: submission.hash,
    amount: amountNumber,
    totalPaid,
    outstanding: Math.max(student.fee_target - totalPaid, 0),
    cleared,
  });
});

paymentsRouter.get("/students/:id/payments", (req, res) => {
  const student = getStudentById(req.params.id);
  if (!student) {
    return res.status(404).json({ error: "student not found" });
  }
  res.json(getPaymentsByStudent(student.id));
});
