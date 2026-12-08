import { Router } from "express";
import { getSchoolById } from "../models/schools.js";
import {
  createStudent,
  getStudentByCode,
  getStudentById,
  listStudentsBySchool,
} from "../models/students.js";
import { getTotalPaid } from "../models/payments.js";
import { createFeeWallet } from "../stellar/accountCreation.js";
import { watchStudentWallet } from "../stellar/horizonListener.js";

export const studentsRouter = Router();

function withBalance(student: ReturnType<typeof getStudentById>) {
  if (!student) return student;
  const paid = getTotalPaid(student.id);
  return { ...student, paid, outstanding: Math.max(student.fee_target - paid, 0) };
}

studentsRouter.post("/schools/:schoolId/students", (req, res) => {
  const school = getSchoolById(req.params.schoolId);
  if (!school) {
    return res.status(404).json({ error: "school not found" });
  }

  const { name, feeTarget } = req.body ?? {};
  if (typeof name !== "string" || name.trim().length === 0) {
    return res.status(400).json({ error: "name is required" });
  }
  if (typeof feeTarget !== "number" || feeTarget <= 0) {
    return res.status(400).json({ error: "feeTarget must be a positive number" });
  }

  const student = createStudent({ schoolId: school.id, name: name.trim(), feeTarget });
  res.status(201).json(student);
});

studentsRouter.get("/schools/:schoolId/students", (req, res) => {
  const school = getSchoolById(req.params.schoolId);
  if (!school) {
    return res.status(404).json({ error: "school not found" });
  }
  res.json(listStudentsBySchool(school.id).map(withBalance));
});

studentsRouter.post("/students/:id/wallet", async (req, res) => {
  const student = getStudentById(req.params.id);
  if (!student) {
    return res.status(404).json({ error: "student not found" });
  }
  if (student.stellar_public_key) {
    return res.status(409).json({ error: "student already has a fee wallet" });
  }

  try {
    const wallet = await createFeeWallet(student.id);
    watchStudentWallet(student.id, wallet.publicKey);
    // The secret key is returned once here and never stored — see
    // stellar/accountCreation.ts for why.
    res.status(201).json(wallet);
  } catch (err) {
    res.status(502).json({
      error: "failed to create Stellar wallet",
      detail: err instanceof Error ? err.message : String(err),
    });
  }
});

studentsRouter.get("/students/code/:code", (req, res) => {
  const student = getStudentByCode(req.params.code);
  if (!student) {
    return res.status(404).json({ error: "student not found" });
  }
  res.json(withBalance(student));
});

studentsRouter.get("/students/:id", (req, res) => {
  const student = getStudentById(req.params.id);
  if (!student) {
    return res.status(404).json({ error: "student not found" });
  }
  res.json(withBalance(student));
});
