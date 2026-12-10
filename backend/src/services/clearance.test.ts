import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createSchool } from "../models/schools.js";
import { createStudent, getStudentById } from "../models/students.js";
import { ingestPayment } from "./clearance.js";

function makeStudent(feeTarget: number) {
  const school = createSchool("Test Academy");
  return createStudent({ schoolId: school.id, name: "Student", feeTarget });
}

// Stellar transaction hashes are unique on the real network, and the
// payments table enforces that globally — so each test needs its own
// distinct hash, even across unrelated students.
function fakeTxHash() {
  return randomUUID();
}

describe("ingestPayment", () => {
  it("tracks partial payments without clearing the student", () => {
    const student = makeStudent(100);

    const result = ingestPayment({
      studentId: student.id,
      stellarTransactionHash: fakeTxHash(),
      amount: 40,
      assetCode: "XLM",
    });

    expect(result).toEqual({ totalPaid: 40, outstanding: 60, cleared: false });
    expect(getStudentById(student.id)?.cleared).toBe(0);
  });

  it("clears the student once the running total reaches the fee target", () => {
    const student = makeStudent(100);

    ingestPayment({ studentId: student.id, stellarTransactionHash: fakeTxHash(), amount: 60, assetCode: "XLM" });
    const result = ingestPayment({
      studentId: student.id,
      stellarTransactionHash: fakeTxHash(),
      amount: 40,
      assetCode: "XLM",
    });

    expect(result).toEqual({ totalPaid: 100, outstanding: 0, cleared: true });
    expect(getStudentById(student.id)?.cleared).toBe(1);
  });

  it("does not double-count the same Stellar transaction hash twice", () => {
    const student = makeStudent(100);
    const hash = fakeTxHash();

    ingestPayment({ studentId: student.id, stellarTransactionHash: hash, amount: 60, assetCode: "XLM" });
    const result = ingestPayment({
      studentId: student.id,
      stellarTransactionHash: hash,
      amount: 60,
      assetCode: "XLM",
    });

    expect(result?.totalPaid).toBe(60);
  });

  it("returns undefined for an unknown student", () => {
    const result = ingestPayment({
      studentId: "does-not-exist",
      stellarTransactionHash: fakeTxHash(),
      amount: 10,
      assetCode: "XLM",
    });

    expect(result).toBeUndefined();
  });
});
