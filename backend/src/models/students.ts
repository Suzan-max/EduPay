import { randomBytes, randomUUID } from "node:crypto";
import { db } from "../db/client.js";

export interface Student {
  id: string;
  school_id: string;
  name: string;
  student_code: string;
  fee_target: number;
  stellar_public_key: string | null;
  cleared: 0 | 1;
  created_at: string;
}

function generateStudentCode(): string {
  return randomBytes(4).toString("hex").toUpperCase();
}

export function createStudent(input: {
  schoolId: string;
  name: string;
  feeTarget: number;
}): Student {
  const id = randomUUID();
  const studentCode = generateStudentCode();
  db.prepare(
    `INSERT INTO students (id, school_id, name, student_code, fee_target)
     VALUES (?, ?, ?, ?, ?)`
  ).run(id, input.schoolId, input.name, studentCode, input.feeTarget);
  return getStudentById(id) as Student;
}

export function getStudentById(id: string): Student | undefined {
  return db.prepare("SELECT * FROM students WHERE id = ?").get(id) as
    | Student
    | undefined;
}

export function getStudentByCode(studentCode: string): Student | undefined {
  return db
    .prepare("SELECT * FROM students WHERE student_code = ?")
    .get(studentCode) as Student | undefined;
}

export function listStudentsBySchool(schoolId: string): Student[] {
  return db
    .prepare("SELECT * FROM students WHERE school_id = ? ORDER BY created_at DESC")
    .all(schoolId) as Student[];
}

export function listStudentsWithWallet(): Student[] {
  return db
    .prepare("SELECT * FROM students WHERE stellar_public_key IS NOT NULL")
    .all() as Student[];
}

export function setStellarPublicKey(id: string, publicKey: string): void {
  db.prepare("UPDATE students SET stellar_public_key = ? WHERE id = ?").run(
    publicKey,
    id
  );
}

export function setCleared(id: string, cleared: boolean): void {
  db.prepare("UPDATE students SET cleared = ? WHERE id = ?").run(
    cleared ? 1 : 0,
    id
  );
}
