import { Router } from "express";
import { getStudentByCode, getStudentById } from "../models/students.js";
import { getLinksByStudent, linkParent } from "../models/parentLinks.js";

export const parentsRouter = Router();

// A parent/payer links to a student using the student's unique code,
// rather than an internal id, since the code is what the institution
// hands out to families.
parentsRouter.post("/students/code/:code/parent-links", (req, res) => {
  const student = getStudentByCode(req.params.code);
  if (!student) {
    return res.status(404).json({ error: "student not found" });
  }

  const { contact } = req.body ?? {};
  if (typeof contact !== "string" || contact.trim().length === 0) {
    return res.status(400).json({ error: "contact is required" });
  }

  res.status(201).json(linkParent(student.id, contact.trim()));
});

parentsRouter.get("/students/:id/parent-links", (req, res) => {
  const student = getStudentById(req.params.id);
  if (!student) {
    return res.status(404).json({ error: "student not found" });
  }
  res.json(getLinksByStudent(student.id));
});
