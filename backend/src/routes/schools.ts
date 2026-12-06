import { Router } from "express";
import { createSchool, getSchoolById, listSchools } from "../models/schools.js";

export const schoolsRouter = Router();

schoolsRouter.post("/", (req, res) => {
  const { name } = req.body ?? {};
  if (typeof name !== "string" || name.trim().length === 0) {
    return res.status(400).json({ error: "name is required" });
  }
  res.status(201).json(createSchool(name.trim()));
});

schoolsRouter.get("/", (_req, res) => {
  res.json(listSchools());
});

schoolsRouter.get("/:id", (req, res) => {
  const school = getSchoolById(req.params.id);
  if (!school) {
    return res.status(404).json({ error: "school not found" });
  }
  res.json(school);
});
