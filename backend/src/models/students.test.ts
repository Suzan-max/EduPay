import { describe, expect, it } from "vitest";
import { createSchool } from "./schools.js";
import { createStudent, getStudentByCode, getStudentById } from "./students.js";

describe("students model", () => {
  it("creates a student with a generated, unique student code", () => {
    const school = createSchool("Test Academy");
    const a = createStudent({ schoolId: school.id, name: "Student A", feeTarget: 100 });
    const b = createStudent({ schoolId: school.id, name: "Student B", feeTarget: 200 });

    expect(a.student_code).toMatch(/^[0-9A-F]{8}$/);
    expect(a.student_code).not.toBe(b.student_code);
  });

  it("looks a student up by id or by student code", () => {
    const school = createSchool("Test Academy");
    const student = createStudent({ schoolId: school.id, name: "Student C", feeTarget: 50 });

    expect(getStudentById(student.id)?.name).toBe("Student C");
    expect(getStudentByCode(student.student_code)?.id).toBe(student.id);
  });

  it("starts a new student unpaid and uncleared", () => {
    const school = createSchool("Test Academy");
    const student = createStudent({ schoolId: school.id, name: "Student D", feeTarget: 75 });

    expect(student.cleared).toBe(0);
    expect(student.stellar_public_key).toBeNull();
  });
});
