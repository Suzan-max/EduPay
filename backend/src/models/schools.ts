import { randomUUID } from "node:crypto";
import { db } from "../db/client.js";

export interface School {
  id: string;
  name: string;
  created_at: string;
}

export function createSchool(name: string): School {
  const id = randomUUID();
  db.prepare("INSERT INTO schools (id, name) VALUES (?, ?)").run(id, name);
  return getSchoolById(id) as School;
}

export function getSchoolById(id: string): School | undefined {
  return db.prepare("SELECT * FROM schools WHERE id = ?").get(id) as
    | School
    | undefined;
}

export function listSchools(): School[] {
  return db.prepare("SELECT * FROM schools ORDER BY created_at DESC").all() as School[];
}
