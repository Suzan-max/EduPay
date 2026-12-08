import { Router } from "express";
import { Keypair } from "@stellar/stellar-sdk";
import { createSchool } from "../models/schools.js";
import { createStudent, getStudentByCode } from "../models/students.js";
import { ingestPayment } from "../services/clearance.js";
import { createFeeWallet } from "../stellar/accountCreation.js";
import { watchStudentWallet } from "../stellar/horizonListener.js";
import { fundWithFriendbot, isTestnet, submitPayment } from "../stellar/sdkHelpers.js";

export const demoRouter = Router();

// One-call setup for the public landing page demo: creates a school and a
// student with a funded testnet fee wallet in a single request, so the demo
// doesn't need to walk a visitor through the full admin flow.
demoRouter.post("/demo/setup", async (_req, res) => {
  if (!isTestnet()) {
    return res.status(403).json({ error: "the demo is only available on testnet" });
  }

  try {
    const school = createSchool("EduPay Demo Academy");
    const student = createStudent({ schoolId: school.id, name: "Demo Student", feeTarget: 50 });
    const wallet = await createFeeWallet(student.id);
    watchStudentWallet(student.id, wallet.publicKey);

    res.status(201).json({
      studentCode: student.student_code,
      feeTarget: student.fee_target,
      publicKey: wallet.publicKey,
    });
  } catch (err) {
    res.status(502).json({
      error: "failed to set up demo",
      detail: err instanceof Error ? err.message : String(err),
    });
  }
});

// Demo-only: funds a brand-new, throwaway testnet keypair via Friendbot and
// uses it to send a real payment to the student's fee wallet. This lets the
// public landing page trigger an actual on-chain payment without ever
// handling a real payer's secret key in the browser.
demoRouter.post("/students/code/:code/demo-payment", async (req, res) => {
  if (!isTestnet()) {
    return res.status(403).json({ error: "demo payments are only available on testnet" });
  }

  const student = getStudentByCode(req.params.code);
  if (!student) {
    return res.status(404).json({ error: "student not found" });
  }
  if (!student.stellar_public_key) {
    return res.status(409).json({ error: "student has no fee wallet yet" });
  }

  const amountNumber = Number(req.body?.amount ?? 10);
  if (!Number.isFinite(amountNumber) || amountNumber <= 0) {
    return res.status(400).json({ error: "amount must be a positive number" });
  }

  try {
    const demoPayer = Keypair.random();
    await fundWithFriendbot(demoPayer.publicKey());

    const submission = await submitPayment({
      payerSecretKey: demoPayer.secret(),
      destinationPublicKey: student.stellar_public_key,
      amount: amountNumber.toString(),
    });

    const result = ingestPayment({
      studentId: student.id,
      stellarTransactionHash: submission.hash,
      amount: amountNumber,
      assetCode: "XLM",
    });

    res.status(201).json({ stellarTransactionHash: submission.hash, amount: amountNumber, ...result });
  } catch (err) {
    res.status(502).json({
      error: "demo payment failed",
      detail: err instanceof Error ? err.message : String(err),
    });
  }
});
