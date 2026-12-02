import { randomUUID } from "node:crypto";
import { db } from "../db/client.js";

export interface ParentLink {
  id: string;
  student_id: string;
  contact: string;
  created_at: string;
}

export function linkParent(studentId: string, contact: string): ParentLink {
  const id = randomUUID();
  db.prepare(
    "INSERT INTO parent_links (id, student_id, contact) VALUES (?, ?, ?)"
  ).run(id, studentId, contact);
  return db.prepare("SELECT * FROM parent_links WHERE id = ?").get(id) as ParentLink;
}

export function getLinksByStudent(studentId: string): ParentLink[] {
  return db
    .prepare("SELECT * FROM parent_links WHERE student_id = ? ORDER BY created_at DESC")
    .all(studentId) as ParentLink[];
}
