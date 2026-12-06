import { Router } from "express";
import { getSchoolById } from "../models/schools.js";
import {
  createStudent,
  getStudentByCode,
  getStudentById,
  listStudentsBySchool,
} from "../models/students.js";
import { getTotalPaid } from "../models/payments.js";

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
