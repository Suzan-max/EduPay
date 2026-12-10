import { describe, expect, it } from "vitest";
import { createSchool } from "../models/schools.js";
import { createStudent, getStudentById } from "../models/students.js";
import { createFeeWallet } from "./accountCreation.js";
import { horizonServer } from "./sdkHelpers.js";

// Hits the real Stellar testnet (Friendbot + Horizon) — slower and
// network-dependent, kept separate from the unit tests in models/ and
// services/ so it can be run or skipped independently.
describe("createFeeWallet (testnet integration)", () => {
  it("funds a real testnet account and persists its public key", async () => {
    const school = createSchool("Test Academy");
    const student = createStudent({ schoolId: school.id, name: "Student", feeTarget: 50 });

    const wallet = await createFeeWallet(student.id);

    expect(wallet.publicKey).toMatch(/^G[A-Z0-9]{55}$/);
    expect(getStudentById(student.id)?.stellar_public_key).toBe(wallet.publicKey);

    const account = await horizonServer.loadAccount(wallet.publicKey);
    expect(Number(account.balances[0].balance)).toBeGreaterThan(0);
  });
});
