import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { studentSchema } from "@/lib/validation";
import { createStudent, listStudents } from "@/lib/students";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ items: await listStudents(request.nextUrl.searchParams.get("q") || "") });
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = studentSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const data = parsed.data;
  try {
    const student = await createStudent(data);
    await audit(admin.email, "create", "student", student.id);
    return NextResponse.json({ item: student }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("UNIQUE")) {
      return NextResponse.json({ error: "This roll and registration combination already exists." }, { status: 409 });
    }
    return NextResponse.json({ error: "Student could not be saved." }, { status: 500 });
  }
}
