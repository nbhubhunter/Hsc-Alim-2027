import "server-only";

import { executeSql, selectOne, selectRows } from "./db";
import type { StudentRecord } from "./types";
import type { InValue } from "@libsql/client";

type DbRow = Record<string, unknown>;

const text = (value: unknown) => value == null ? "" : String(value);
const number = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export function mapStudent(row: DbRow): StudentRecord {
  return {
    id: text(row.id),
    studentName: text(row.student_name),
    rollNumber: text(row.roll_number),
    registrationNumber: text(row.registration_number),
    board: text(row.board),
    examYear: number(row.exam_year),
    examType: text(row.exam_type),
    resultStatus: text(row.result_status),
    gpa: row.gpa == null ? null : number(row.gpa),
    institutionEiinf: text(row.institution_eiinf),
    consentStatus: text(row.consent_status) as StudentRecord["consentStatus"],
    consentAt: row.consent_at == null ? null : number(row.consent_at),
    createdAt: number(row.created_at),
    updatedAt: number(row.updated_at)
  };
}

const select = `SELECT id, student_name, roll_number, registration_number, board, exam_year,
  exam_type, result_status, gpa, institution_eiinf, consent_status, consent_at, created_at, updated_at
  FROM students`;

export async function listStudents(search = ""): Promise<StudentRecord[]> {
  const term = search.trim();
  const rows = term
    ? await selectRows<DbRow>(
        `${select} WHERE student_name LIKE ? OR roll_number LIKE ? OR registration_number LIKE ? OR board LIKE ?
         ORDER BY updated_at DESC LIMIT 500`,
        [`%${term}%`, `%${term}%`, `%${term}%`, `%${term}%`]
      )
    : await selectRows<DbRow>(`${select} ORDER BY updated_at DESC LIMIT 500`);
  return rows.map(mapStudent);
}

export async function getStudent(id: string): Promise<StudentRecord | null> {
  const row = await selectOne<DbRow>(`${select} WHERE id = ?`, [id]);
  return row ? mapStudent(row) : null;
}

export type StudentInput = {
  id?: string;
  studentName: string;
  rollNumber: string;
  registrationNumber: string;
  board: string;
  examYear: number;
  examType: "HSC" | "Alim";
  resultStatus: string;
  gpa: number | "";
  institutionEiinf: string;
};

export async function createStudent(input: StudentInput): Promise<StudentRecord> {
  const id = input.id || crypto.randomUUID();
  const now = Date.now();
  await executeSql(
    `INSERT INTO students (
      id, student_name, roll_number, registration_number, board, exam_year, exam_type,
      result_status, gpa, institution_eiinf, consent_status, consent_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'granted', ?, ?, ?)`,
    [
      id, input.studentName, input.rollNumber, input.registrationNumber, input.board,
      input.examYear, input.examType, input.resultStatus,
      input.gpa === "" ? null : input.gpa, input.institutionEiinf, now, now, now
    ]
  );
  const created = await getStudent(id);
  if (!created) throw new Error("Student could not be read after creation.");
  return created;
}

export async function updateStudent(input: StudentInput & { id: string }): Promise<StudentRecord | null> {
  const now = Date.now();
  await executeSql(
    `UPDATE students SET student_name = ?, roll_number = ?, registration_number = ?, board = ?,
      exam_year = ?, exam_type = ?, result_status = ?, gpa = ?, institution_eiinf = ?,
      consent_status = 'granted', consent_at = COALESCE(consent_at, ?), updated_at = ?
     WHERE id = ?`,
    [
      input.studentName, input.rollNumber, input.registrationNumber, input.board,
      input.examYear, input.examType, input.resultStatus,
      input.gpa === "" ? null : input.gpa, input.institutionEiinf, now, now, input.id
    ]
  );
  return getStudent(input.id);
}

export async function deleteStudent(id: string) {
  await executeSql("DELETE FROM students WHERE id = ?", [id]);
}

export async function studentStats() {
  const row = await selectOne<DbRow>(`SELECT COUNT(*) AS total,
    SUM(CASE WHEN exam_type = 'HSC' THEN 1 ELSE 0 END) AS hsc,
    SUM(CASE WHEN exam_type = 'Alim' THEN 1 ELSE 0 END) AS alim
    FROM students`);
  return {
    total: number(row?.total),
    hsc: number(row?.hsc),
    alim: number(row?.alim)
  };
}

export async function contentStats() {
  const row = await selectOne<DbRow>(`SELECT
    (SELECT COUNT(*) FROM content_items) AS content,
    (SELECT COUNT(*) FROM questions) AS questions,
    (SELECT COUNT(*) FROM admin_audit_logs) AS audits`);
  const studentRow = await selectOne<DbRow>("SELECT COUNT(*) AS total FROM students");
  return {
    content: number(row?.content),
    questions: number(row?.questions),
    audits: number(row?.audits),
    students: number(studentRow?.total)
  };
}

export async function recentStudents(limit = 6): Promise<StudentRecord[]> {
  const rows = await selectRows<DbRow>(`${select} ORDER BY updated_at DESC LIMIT ?`, [limit as InValue]);
  return rows.map(mapStudent);
}
